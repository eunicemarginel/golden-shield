// IndexNow tells Bing (and through it ChatGPT Search and Copilot), Yandex,
// Naver and Seznam the moment a page changes, instead of waiting for the next
// crawl. https://www.indexnow.org/documentation

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.golden-shield.com.sg";
const ENDPOINT = "https://api.indexnow.org/indexnow";

// Served by src/app/indexnow-key.txt/route.ts. IndexNow allows a custom key
// location as long as it is on the same host as the submitted URLs.
export const INDEXNOW_KEY_PATH = "/indexnow-key.txt";

export function getIndexNowKey(): string | null {
  const key = process.env.INDEXNOW_KEY?.trim();
  // The spec requires 8-128 characters of a-z, A-Z, 0-9 and "-".
  return key && /^[a-zA-Z0-9-]{8,128}$/.test(key) ? key : null;
}

/**
 * Submits site paths (e.g. "/blog/my-post") to IndexNow. Never throws: a
 * failed ping must not break saving content in the admin panel.
 */
export async function submitToIndexNow(paths: string[]): Promise<void> {
  const key = getIndexNowKey();
  // Skip outside production so local edits and seeding don't ping search
  // engines, and skip entirely until a key is configured.
  if (!key || process.env.NODE_ENV !== "production") return;

  const urlList = [...new Set(paths)].map((path) => `${SITE_URL}${path}`);
  if (urlList.length === 0) return;

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key,
        keyLocation: `${SITE_URL}${INDEXNOW_KEY_PATH}`,
        urlList,
      }),
      signal: AbortSignal.timeout(5000),
    });
    // 200 = accepted, 202 = accepted, key validation pending.
    if (!res.ok) {
      console.warn(`IndexNow: ${res.status} ${res.statusText} for ${urlList.join(", ")}`);
    }
  } catch (error) {
    console.warn("IndexNow: request failed", error);
  }
}
