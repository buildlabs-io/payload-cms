import { revalidateTag } from "next/cache";

import { AppConst } from "@/lib/core/types/types";

/**
 * Refreshes the whole site: every cached query and every page built from it.
 * The number in this folder's name is the secret: anyone with the link can clear the cache.
 */
export function GET(): Response {
  revalidateTag(AppConst.CACHE_TAG_ALL, { expire: 0 });

  return Response.json(
    { revalidated: true, at: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
