import type { Form } from "@/payload-types";
import { getPayloadClient } from "@/lib/payload";
import { CONTRACT_LENGTHS, DAYS_PER_WEEK, SHIFT_HOURS, SITE_TYPES } from "@/lib/quoteOptions";

// The site's forms are Payload form-builder documents, created on first use
// and looked up by title afterwards. Submissions land in "form-submissions"
// and each form emails CONTACT_FORM_RECIPIENTS through Resend.

const CONTACT_FORM_TITLE = "Contact Page Enquiry";
const QUOTE_FORM_TITLE = "Quote Request";

type FormFields = NonNullable<Form["fields"]>;
type FormEmails = NonNullable<Form["emails"]>;

function paragraph(text: string) {
  return {
    type: "paragraph",
    version: 1,
    direction: "ltr" as const,
    format: "" as const,
    indent: 0,
    children: [
      {
        type: "text",
        text,
        version: 1,
        format: 0,
        detail: 0,
        mode: "normal",
        style: "",
      },
    ],
  };
}

function richText(paragraphs: string[]) {
  return {
    root: {
      type: "root",
      direction: "ltr" as const,
      format: "" as const,
      indent: 0,
      version: 1,
      children: paragraphs.map(paragraph),
    },
  };
}

function recipients() {
  return (process.env.CONTACT_FORM_RECIPIENTS || "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
}

/** One notification email per recipient. Lines may use {{fieldName}}. */
function notificationEmails({
  subject,
  lines,
  replyTo,
}: {
  subject: string;
  lines: string[];
  replyTo?: string;
}): FormEmails {
  return recipients().map((emailTo) => ({
    emailTo,
    emailFrom: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
    ...(replyTo ? { replyTo } : {}),
    subject,
    message: richText(lines),
  }));
}

// The plain text of an email body, one entry per paragraph.
type RichTextNode = { text?: unknown; children?: RichTextNode[] };
const messageLines = (message: FormEmails[number]["message"]) =>
  ((message?.root?.children ?? []) as RichTextNode[]).map((p) =>
    (p.children ?? []).map((c) => (typeof c.text === "string" ? c.text : "")).join(""),
  );

// What the self-heal compares: everything that comes from env vars or code,
// so editing the fields or email text here updates forms that already exist.
const emailSignature = (emails: FormEmails) =>
  JSON.stringify(
    emails.map((e) => [e.emailTo, e.emailFrom, e.replyTo ?? null, e.subject, messageLines(e.message)]),
  );
const fieldSignature = (fields: FormFields) =>
  JSON.stringify(
    fields.map((f) => [
      f.blockType,
      "name" in f ? f.name : null,
      "label" in f ? (f.label ?? null) : null,
      "required" in f ? !!f.required : false,
      "options" in f ? (f.options ?? []).map((o) => o.value) : null,
    ]),
  );

async function getOrCreateForm({
  title,
  fields,
  emails,
  submitButtonLabel,
  confirmationMessage,
}: {
  title: string;
  fields: FormFields;
  emails: FormEmails;
  submitButtonLabel: string;
  confirmationMessage: string;
}): Promise<number> {
  const payload = await getPayloadClient();

  const existing = await payload.find({
    collection: "forms",
    where: { title: { equals: title } },
    limit: 1,
  });
  if (existing.docs[0]) {
    const doc = existing.docs[0];
    // Self-heal: compare against what's actually configured (not just
    // "empty or not") so this also catches drift - e.g. CONTACT_FORM_RECIPIENTS
    // or RESEND_FROM_EMAIL changing later, or a stale value left over from
    // an earlier test - rather than only fixing itself once, the first time
    // the doc happens to be empty.
    const emailsDrifted =
      emails.length > 0 && emailSignature(doc.emails ?? []) !== emailSignature(emails);
    const fieldsDrifted = fieldSignature(doc.fields ?? []) !== fieldSignature(fields);
    if (emailsDrifted || fieldsDrifted) {
      await payload.update({
        collection: "forms",
        id: doc.id,
        data: {
          ...(emailsDrifted ? { emails } : {}),
          ...(fieldsDrifted ? { fields } : {}),
        },
      });
    }
    return doc.id;
  }

  const form = await payload.create({
    collection: "forms",
    data: {
      title,
      fields,
      submitButtonLabel,
      emails,
      confirmationType: "message",
      confirmationMessage: richText([confirmationMessage]),
    },
  });

  return form.id;
}

export function getOrCreateContactForm(): Promise<number> {
  return getOrCreateForm({
    title: CONTACT_FORM_TITLE,
    fields: [
      { blockType: "text", name: "name", label: "Name", required: true, width: 50 },
      { blockType: "text", name: "company", label: "Company", required: false, width: 50 },
      { blockType: "email", name: "email", label: "Email", required: true, width: 50 },
      { blockType: "text", name: "phone", label: "Phone", required: false, width: 50 },
      { blockType: "textarea", name: "message", label: "How can we help?", required: true },
    ],
    emails: notificationEmails({
      subject: "New enquiry from {{name}}",
      lines: [
        "New contact form enquiry:",
        "Name: {{name}}",
        "Company: {{company}}",
        "Email: {{email}}",
        "Phone: {{phone}}",
        "Message: {{message}}",
      ],
    }),
    submitButtonLabel: "Send Enquiry",
    confirmationMessage: "Thanks for reaching out — we'll get back to you within 1 business day.",
  });
}

const options = (values: readonly string[]) => values.map((value) => ({ label: value, value }));

export function getOrCreateQuoteForm(): Promise<number> {
  return getOrCreateForm({
    title: QUOTE_FORM_TITLE,
    // These blocks only label submissions in /admin; the form itself is
    // src/components/QuoteForm.tsx. startDate is a text block because the
    // plugin's date block is disabled (enabling it needs a DB migration).
    fields: [
      { blockType: "text", name: "name", label: "Name", required: true, width: 50 },
      { blockType: "text", name: "company", label: "Company", width: 50 },
      { blockType: "email", name: "email", label: "Email", required: true, width: 50 },
      { blockType: "text", name: "phone", label: "Phone", required: true, width: 50 },
      { blockType: "select", name: "siteType", label: "Site type", required: true, options: options(SITE_TYPES) },
      { blockType: "textarea", name: "ranks", label: "Officers by rank", required: true },
      { blockType: "number", name: "officers", label: "Total officers", required: true },
      { blockType: "select", name: "shiftHours", label: "Shift hours", required: true, options: options(SHIFT_HOURS) },
      { blockType: "select", name: "daysPerWeek", label: "Days per week", required: true, options: options(DAYS_PER_WEEK) },
      { blockType: "text", name: "startDate", label: "Start date", required: true },
      { blockType: "select", name: "contractLength", label: "Contract length", options: options(CONTRACT_LENGTHS) },
      { blockType: "text", name: "siteAddress", label: "Site address / postal code" },
      { blockType: "textarea", name: "notes", label: "Additional notes" },
    ],
    emails: notificationEmails({
      subject: "New quote request: {{siteType}}, {{officers}} officers ({{name}})",
      // Reply straight to the customer from the notification email.
      replyTo: "{{email}}",
      lines: [
        "New quote request from the website:",
        "Name: {{name}}",
        "Company: {{company}}",
        "Email: {{email}}",
        "Phone: {{phone}}",
        "Site type: {{siteType}}",
        "Officers by rank: {{ranks}}",
        "Total officers: {{officers}}",
        "Shift hours: {{shiftHours}}",
        "Days per week: {{daysPerWeek}}",
        "Start date: {{startDate}}",
        "Contract length: {{contractLength}}",
        "Site address / postal code: {{siteAddress}}",
        "Additional notes: {{notes}}",
      ],
    }),
    submitButtonLabel: "Request Quote",
    confirmationMessage: "Thanks — we'll send your quotation within 1 business day.",
  });
}
