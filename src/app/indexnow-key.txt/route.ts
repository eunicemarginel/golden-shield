import { getIndexNowKey } from "@/lib/indexnow";

// IndexNow fetches this file to confirm we own the site: its body must be
// exactly the key we submit with.
export async function GET() {
  const key = getIndexNowKey();
  if (!key) return new Response("Not found", { status: 404 });
  return new Response(key, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
