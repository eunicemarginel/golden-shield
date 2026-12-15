import { getPayloadClient } from "@/lib/payload";
import { companyInfo } from "@/lib/nav";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.golden-shield.com.sg";

function section(title: string, docs: { title: string; slug: string; summary?: string }[], base: string) {
  if (docs.length === 0) return "";
  const lines = docs.map((doc) => `- [${doc.title}](${SITE_URL}${base}/${doc.slug})${doc.summary ? `: ${doc.summary}` : ""}`);
  return `## ${title}\n\n${lines.join("\n")}\n`;
}

export async function GET() {
  const payload = await getPayloadClient();

  const [services, products, industries, posts, faqs] = await Promise.all([
    payload.find({ collection: "services", where: { category: { equals: "core" } }, limit: 200, pagination: false }),
    payload.find({ collection: "products", limit: 200, pagination: false }),
    payload.find({ collection: "industries", limit: 200, pagination: false }),
    payload.find({ collection: "posts", limit: 200, pagination: false }),
    payload.find({ collection: "faqs", limit: 200, pagination: false }),
  ]);

  // Q&A pairs are the format AI assistants quote most readily, so the FAQs
  // are inlined here rather than only linked.
  const faqSection =
    faqs.docs.length > 0
      ? `## Frequently Asked Questions\n\n${faqs.docs
          .map((faq) => `### ${faq.question}\n\n${faq.answer}`)
          .join("\n\n")}\n`
      : "";

  const enforcement = await payload.find({
    collection: "services",
    where: { category: { equals: "enforcement" } },
    limit: 200,
    pagination: false,
  });

  const body = `# Golden Shield Security Services

> Licensed, technology-driven security company headquartered in Singapore, founded in 2019. Combines trained manpower (guarding, patrol, concierge, VIP protection) with AI-powered surveillance technology (CCTV, access control, AI human/vehicle detection, virtual guard patrolling) and a 24/7 command centre. PLRD-licensed and a member of Security Association Singapore (SAS).

Key pages:
- Home: ${SITE_URL}/
- About: ${SITE_URL}/about
- Contact: ${SITE_URL}/contact-us
- Get a quote (site type, officers, shift hours, start date): ${SITE_URL}/get-a-quote
- FAQ: ${SITE_URL}/faq
- Careers: ${SITE_URL}/careers

Contact:
- Phone / WhatsApp: ${companyInfo.phone}
- Email: ${companyInfo.email}
- Office: ${companyInfo.address}
- Area served: all of Singapore

${section("Security Services", services.docs.map((d) => ({ title: d.title, slug: d.slug ?? "", summary: d.summary })), "/services")}
${section("Enforcement & Compliance", enforcement.docs.map((d) => ({ title: d.title, slug: d.slug ?? "", summary: d.summary })), "/enforcement-and-compliance")}
${section("Products & AI Technology", products.docs.map((d) => ({ title: d.title, slug: d.slug ?? "", summary: d.summary })), "/products")}
${section("Industries Served", industries.docs.map((d) => ({ title: d.title, slug: d.slug ?? "", summary: d.summary })), "/industries")}
${section("Blog & Resources", posts.docs.map((d) => ({ title: d.title, slug: d.slug ?? "", summary: d.excerpt })), "/blog")}
${faqSection}`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
