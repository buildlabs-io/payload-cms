import ImageVideo from "@/components/ui/image-video";
import type { UploadMedia } from "@/lib/core/utilities";
import type { ReactNode } from "react";

/** Navy page opening for articles: text at the start, image at the end. */
export default function SplitHero({
  children,
  image,
}: {
  children: ReactNode;
  image?: UploadMedia | null;
}) {
  return (
    <header data-theme="dark" className="band border-t-0">
      <div className="container grid items-center gap-x-14 gap-y-10 py-12 lg:grid-cols-2 lg:py-20">
        <div>{children}</div>

        {image && (
          <ImageVideo
            priority
            resource={image}
            size="(max-width: 1023px) 92vw, 33rem"
            className="overflow-hidden rounded-2xl border border-border bg-card"
            imgClassName="h-auto w-full"
          />
        )}
      </div>
    </header>
  );
}
