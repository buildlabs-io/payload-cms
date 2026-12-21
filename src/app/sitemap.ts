import appConfig from "@/lib/core/config";
import DAL from "@/lib/core/dal";
import { CollectionName } from "@/lib/core/types/types";
import { getDocPath } from "@/lib/core/utilities";
import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const data = await DAL.querySitemapData();

    return ([CollectionName.pages, CollectionName.blog] as const).flatMap(
      (collection) =>
        data[collection].map(({ slug, updatedAt }) => ({
          url: `${appConfig.BASE_URL}${getDocPath(collection, encodeURIComponent(slug))}`,
          lastModified: updatedAt,
        })),
    );
  } catch {
    return [];
  }
}
