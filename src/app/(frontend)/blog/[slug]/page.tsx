import { notFound } from "next/navigation";

import BlogHero from "@/components/blocks/heros/blog-hero";
import {
  BlogComments,
  ContactCta,
  RelatedArticles,
  TableOfContents,
} from "@/components/shared/blog-components";
import { JsonLdViewScript } from "@/components/shared/elements-ssr";
import RichText from "@/components/ui/rich-text";
import DAL from "@/lib/core/dal";
import { CollectionName } from "@/lib/core/types/types";
import { extractNodesText, getDecodedSlug } from "@/lib/core/utilities";
import { buildMetadata, notFoundMetadata } from "@/lib/seo/metadata";
import type { PropsSlug, MetaInput } from "@/lib/core/types/types";
import type { BlogComment } from "@/payload-types";
import type { Metadata } from "next";
export const dynamic = "force-static";

export async function generateMetadata({
  params,
}: PropsSlug): Promise<Metadata> {
  const slug = await getDecodedSlug(params);
  const article = await DAL.queryBlogBySlug(slug);
  if (!article) return notFoundMetadata();
  return buildMetadata({
    ...article.meta,
    path: `${CollectionName.blog}/${slug}`,
    modifiedTime: article.updatedAt,
    publishedTime: article.publishedAt,
  } as MetaInput);
}

export default async function BlogArticlePage({ params }: PropsSlug) {
  const slug = await getDecodedSlug(params);

  const article = await DAL.queryBlogBySlug(slug);
  if (!article) return notFound();

  const headings = article.content.root.children
    .filter((node) => node.tag === "h2")
    .map((node) => extractNodesText([node]).trim());
  const relatedArticles = (article.relatedArticles ?? []).filter(
    (related) => typeof related === "object",
  );

  return (
    <article>
      <JsonLdViewScript collection={CollectionName.blog} entity={article} />
      <BlogHero article={article} />

      <div className="container grid gap-x-16 gap-y-8 pt-section lg:grid-cols-[minmax(0,1fr)_16rem]">
        {headings.length > 2 && (
          <TableOfContents
            className="lg:col-start-2 lg:row-start-1"
            headings={headings}
          />
        )}

        <RichText
          className="article-text min-w-0 max-w-[46rem] lg:col-start-1 lg:row-start-1"
          data={article.content}
          enableGutter={false}
        />
      </div>

      <div className="container my-section space-y-section">
        <ContactCta />
        <RelatedArticles articles={relatedArticles} />
        <BlogComments
          comments={(article.comments?.docs ?? []) as BlogComment[]}
          blogId={article.id}
        />
      </div>
    </article>
  );
}
