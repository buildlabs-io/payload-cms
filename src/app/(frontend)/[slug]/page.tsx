import { notFound, redirect } from "next/navigation";

import BlockList from "@/components/blocks/block-list";
import PageHero from "@/components/blocks/heros/page-hero";
import { pageBlocks } from "@/components/blocks/page-blocks";
import { JsonLdViewScript } from "@/components/shared/elements-ssr";
import appConfig from "@/lib/core/config";
import DAL from "@/lib/core/dal";
import { CollectionName } from "@/lib/core/types/types";
import { getDecodedSlug, rendersOwnH1 } from "@/lib/core/utilities";
import { buildMetadata, notFoundMetadata } from "@/lib/seo/metadata";
import type { PropsSlug, MetaInput } from "@/lib/core/types/types";
import type { Metadata } from "next";

export const dynamic = "force-static";

export async function generateMetadata({
  params,
}: PropsSlug): Promise<Metadata> {
  const slug = await getDecodedSlug(params);
  const page = await DAL.queryPageBySlug(slug);
  if (!page) return notFoundMetadata();
  return buildMetadata({
    ...page.meta,
    path: slug === appConfig.HOME_SLUG ? "" : slug,
  } as MetaInput);
}

export default async function PagePage({ params }: PropsSlug) {
  const slug = await getDecodedSlug(params);
  const page = await DAL.queryPageBySlug(slug);
  if (!page) {
    const destination = await DAL.resolveRedirectDestination(slug);
    if (destination) redirect(destination);
    notFound();
  }
  return (
    <article>
      <JsonLdViewScript collection={CollectionName.pages} entity={page} />
      {!rendersOwnH1(page) && <h1 className="sr-only">{page.title}</h1>}
      <PageHero {...page.hero} />
      <BlockList components={pageBlocks} blocks={page.layout} />
    </article>
  );
}
