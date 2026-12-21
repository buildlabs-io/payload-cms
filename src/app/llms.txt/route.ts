import appConfig from "@/lib/core/config";
import DAL from "@/lib/core/dal";
import { CollectionName, type SitemapItem } from "@/lib/core/types/types";
import { getDocPath } from "@/lib/core/utilities";

export const dynamic = "force-static";

const section = (
  heading: string,
  collection: CollectionName,
  items: SitemapItem[],
) =>
  items.length
    ? [
        `## ${heading}`,
        "",
        ...items.map(
          ({ slug, title }) =>
            `- [${title}](${appConfig.BASE_URL}${getDocPath(collection, slug)})`,
        ),
        "",
      ]
    : [];

/** A Markdown map of the site for AI assistants (llmstxt.org); built from the same data as the sitemap. */
export async function GET(): Promise<Response> {
  const [{ pages, blog }, home] = await Promise.all([
    DAL.querySitemapData(),
    DAL.queryPageBySlug(appConfig.HOME_SLUG),
  ]);
  const description = home?.meta?.description;

  const text = [
    `# ${appConfig.SITE_NAME}`,
    "",
    ...(description ? [`> ${description}`, ""] : []),
    // The home page first, then the rest.
    ...section(
      "Pages",
      CollectionName.pages,
      [...pages].sort(
        (a, b) =>
          Number(b.slug === appConfig.HOME_SLUG) -
          Number(a.slug === appConfig.HOME_SLUG),
      ),
    ),
    ...section("Articles", CollectionName.blog, blog),
  ].join("\n");

  return new Response(text, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
