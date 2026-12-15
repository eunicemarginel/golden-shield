import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { QuoteForm } from "@/components/QuoteForm";
import { Reveal } from "@/components/Reveal";
import { JsonLd } from "@/components/JsonLd";
import { PhoneIcon, MailIcon, WhatsAppIcon } from "@/components/icons";
import { companyInfo, whatsappLink } from "@/lib/nav";
import { getOrCreateQuoteForm } from "@/lib/forms";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Get a Quote",
  description:
    "Request a security guarding quote from Golden Shield Security Services. Tell us your site, number of officers and shift hours, and we'll send a quotation within 1 business day.",
  alternates: { canonical: "/get-a-quote" },
};

const trustPoints = [
  { label: "Quotation", value: "Within 1 business day" },
  { label: "Licensing", value: "PLRD Licensed Officers" },
  { label: "Availability", value: "24/7 Command Centre" },
];

// Today in Singapore as YYYY-MM-DD, the earliest start date the form allows.
function todayInSingapore() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Singapore" }).format(new Date());
}

export default async function GetAQuotePage({ searchParams }: PageProps<"/get-a-quote">) {
  const { siteType } = await searchParams;
  const quoteFormId = await getOrCreateQuoteForm();

  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", url: "/" }, { name: "Get a Quote", url: "/get-a-quote" }])} />
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="grid-texture pointer-events-none absolute inset-0" />
        <Container className="relative pt-28 pb-20">
          <Reveal immediate>
            <span className="text-sm font-semibold uppercase tracking-widest text-gold-bright">
              Get a Quote
            </span>
            <h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight">
              Get a Security Quote
            </h1>
            <p className="mt-4 max-w-2xl text-ink-muted">
              Tell us about your site and the coverage you need. The more we
              know up front, the faster we can send an accurate quotation.
            </p>

            <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
              {trustPoints.map((point) => (
                <div key={point.label}>
                  <dt className="text-xs uppercase tracking-widest text-ink-muted">
                    {point.label}
                  </dt>
                  <dd className="mt-1 font-semibold text-gold-bright">
                    {point.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </Container>
      </section>

      <Container className="py-20">
        <Reveal className="grid gap-8 lg:grid-cols-5">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8 lg:col-span-3">
            <h2 className="text-lg font-semibold text-foreground">Request a quotation</h2>
            <p className="mt-1 text-sm text-foreground-muted">
              Not sure about something? Pick &ldquo;Not sure&rdquo; and we&apos;ll
              work it out together.
            </p>
            <div className="mt-8">
              <QuoteForm
                formId={quoteFormId}
                minDate={todayInSingapore()}
                defaultSiteType={typeof siteType === "string" ? siteType : undefined}
              />
            </div>
          </div>

          <div className="self-start rounded-2xl border border-gold/30 bg-ink p-6 text-white sm:p-8 lg:col-span-2">
            <h2 className="text-lg font-semibold">Prefer to talk?</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Call or message us and we&apos;ll take your requirements over the phone.
            </p>
            <dl className="mt-6 space-y-5 text-sm">
              <div className="flex gap-3">
                <span className="mt-0.5 text-gold-bright">
                  <PhoneIcon className="h-5 w-5" />
                </span>
                <div>
                  <dt className="font-medium text-white">Phone</dt>
                  <dd className="mt-1 text-ink-muted">
                    <a href={`tel:${companyInfo.phone}`} className="hover:text-gold-bright">
                      {companyInfo.phone}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="mt-0.5 text-gold-bright">
                  <WhatsAppIcon className="h-5 w-5" />
                </span>
                <div>
                  <dt className="font-medium text-white">WhatsApp</dt>
                  <dd className="mt-1 text-ink-muted">
                    <a
                      href={whatsappLink("Hi Golden Shield, I'd like a quote for security services.")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-gold-bright"
                    >
                      Message us on WhatsApp
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="mt-0.5 text-gold-bright">
                  <MailIcon className="h-5 w-5" />
                </span>
                <div>
                  <dt className="font-medium text-white">Email</dt>
                  <dd className="mt-1 text-ink-muted">
                    <a href={`mailto:${companyInfo.email}`} className="hover:text-gold-bright">
                      {companyInfo.email}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
