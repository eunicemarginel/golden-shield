import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from "payload";
import { submitToIndexNow } from "@/lib/indexnow";

type Doc = { slug?: string | null; _status?: "draft" | "published" | null } & Record<string, unknown>;

/** Returns the public paths a document affects, e.g. its page and listing. */
type PathsFor = (doc: Doc) => string[];

// Collections without drafts have no _status, so they always count as live.
// On create Payload passes previousDoc as {}, so require an id to rule that out.
const isLive = (doc?: Doc | null) => !!doc?.id && doc._status !== "draft";

/**
 * Pings IndexNow when a live page changes. Covers publishing, editing a
 * published page, unpublishing (so the engine drops it) and slug changes (the
 * old URL is sent too, so it is recrawled and dropped). Draft saves and
 * autosaves are ignored.
 */
export function indexNowAfterChange(pathsFor: PathsFor): CollectionAfterChangeHook {
  return async ({ doc, previousDoc, context }) => {
    if (context?.skipIndexNow) return doc;

    const paths: string[] = [];
    if (isLive(doc)) paths.push(...pathsFor(doc));
    if (isLive(previousDoc)) paths.push(...pathsFor(previousDoc));

    if (paths.length > 0) await submitToIndexNow(paths);
    return doc;
  };
}

export function indexNowAfterDelete(pathsFor: PathsFor): CollectionAfterDeleteHook {
  return async ({ doc, context }) => {
    if (context?.skipIndexNow || !isLive(doc)) return doc;
    await submitToIndexNow(pathsFor(doc));
    return doc;
  };
}

/** Both hooks for a collection, ready to spread into its `hooks` config. */
export function indexNowHooks(pathsFor: PathsFor) {
  return {
    afterChange: [indexNowAfterChange(pathsFor)],
    afterDelete: [indexNowAfterDelete(pathsFor)],
  };
}
