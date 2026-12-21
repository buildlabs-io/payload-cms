import Link from "next/link";

import ImageVideo from "@/components/ui/image-video";
import appConfig from "@/lib/core/config";
import { CollectionName } from "@/lib/core/types/types";
import { createJsonLdByModel } from "@/lib/seo/jsonld";
import type { ResolvedPage } from "@/lib/core/types/types";
import type { Blog, Media } from "@/payload-types";

export const Logo = ({ resource }: { resource: Media }) => (
  <Link
    href="/"
    aria-label={resource.alt ? undefined : appConfig.SITE_NAME}
    className="inline-flex min-h-11 items-center rounded-md"
  >
    <ImageVideo
      resource={resource}
      eager
      size="9rem"
      imgClassName="h-8 w-auto max-w-[9rem] object-contain mix-blend-multiply dark:mix-blend-screen dark:invert"
    />
  </Link>
);

export const JsonLd = ({ data }: { data: unknown }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(data)
        .replace(/</g, "\\u003c")
        .replace(/>/g, "\\u003e")
        .replace(/&/g, "\\u0026"),
    }}
  />
);

type JsonLdViewScriptProps =
  | { collection: CollectionName.pages; entity: ResolvedPage }
  | { collection: CollectionName.blog; entity: Blog };

export const JsonLdViewScript = ({
  collection,
  entity,
}: JsonLdViewScriptProps) => (
  <JsonLd data={createJsonLdByModel(collection, entity)} />
);
