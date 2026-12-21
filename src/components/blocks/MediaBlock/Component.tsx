import ImageVideo from "@/components/ui/image-video";
import type { Media, MediaBlock as MediaBlockProps } from "@/payload-types";

export default function MediaBlock({
  enableGutter = true,
  media,
}: MediaBlockProps & { enableGutter?: boolean }) {
  return (
    <div className={enableGutter ? "container my-section" : undefined}>
      <ImageVideo
        imgClassName="m-0 h-auto w-full rounded-2xl border border-border"
        resource={media as Media}
      />
    </div>
  );
}
