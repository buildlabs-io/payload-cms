import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import ImageVideo from "@/components/ui/image-video";
import { getDocPath } from "@/lib/core/utilities";
import type { CardDocData } from "@/lib/core/types/types";
import type { SeoMedia } from "@/payload-types";

export default function Card({
  doc,
  imageSizes = "(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 22rem",
  priority,
}: {
  doc: CardDocData;
  imageSizes?: string;
  /** The first card of a list page is its main image. */
  priority?: boolean;
}) {
  const t = useTranslations("general");
  const { relationTo, value } = doc;
  const { slug, meta, title } = value;
  const { description, image } = meta;

  const href = getDocPath(relationTo, slug);

  return (
    // The ring sits on the card: the card clips its image corners, so a ring on the link would be cut off.
    <article className="h-full overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-brand has-[a:focus-visible]:border-brand has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring has-[a:focus-visible]:ring-offset-2 has-[a:focus-visible]:ring-offset-background">
      <Link
        href={href}
        className="flex h-full flex-col focus-visible:ring-0 focus-visible:ring-offset-0"
      >
        {image && (
          <ImageVideo
            resource={image as SeoMedia}
            priority={priority}
            size={imageSizes}
            fill
            className="relative aspect-[40/21] w-full overflow-hidden border-b border-border bg-secondary"
            imgClassName="object-cover object-top"
          />
        )}

        <div className="flex flex-1 flex-col p-5 lg:p-6">
          <h3 className="text-lg leading-snug font-bold text-balance">
            {title}
          </h3>
          {description && (
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-pretty text-muted-foreground">
              {description}
            </p>
          )}
          <span className="mt-auto flex items-center gap-2 pt-5 text-sm font-bold text-brand">
            {t(`cardLink.${relationTo}`)}
            <ArrowRight aria-hidden className="size-4 rtl:-scale-x-100" />
          </span>
        </div>
      </Link>
    </article>
  );
}
