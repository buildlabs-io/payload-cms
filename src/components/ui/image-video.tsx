import NextImage from "next/image";

import { getSizedVariant, resolveMediaUrl } from "@/lib/core/utilities";
import type { MediaVariant, UploadMedia } from "@/lib/core/utilities";

// Most media sits in the page container (72rem), so that is the widest it is drawn.
const DEFAULT_SIZES = "(max-width: 72rem) 100vw, 72rem";

type Props = {
  className?: string;
  fill?: boolean;
  imgClassName?: string;
  /** Above the fold: load now. */
  eager?: boolean;
  /** The page's main image: load now and ahead of other images. */
  priority?: boolean;
  resource: UploadMedia;
  size?: string;
  variant?: MediaVariant;
  videoClassName?: string;
};

const MediaImage = ({
  eager,
  fill,
  imgClassName,
  priority,
  resource,
  size = DEFAULT_SIZES,
  variant,
}: Props) => {
  const sized = getSizedVariant(resource, variant);
  const dimensions = {
    width: sized?.width ?? resource.width ?? undefined,
    height: sized?.height ?? resource.height ?? undefined,
  };

  return (
    <NextImage
      alt={resource.alt || ""}
      className={imgClassName}
      src={resolveMediaUrl(resource, variant)}
      sizes={size}
      loading={priority || eager ? "eager" : undefined}
      fetchPriority={priority ? "high" : undefined}
      {...(fill ? { fill } : dimensions)}
    />
  );
};

const MediaVideo = ({ resource, videoClassName }: Props) => (
  <video
    autoPlay
    controls
    loop
    muted
    playsInline
    className={videoClassName}
    aria-label={resource.alt || ""}
  >
    <source src={resolveMediaUrl(resource)} type={resource.mimeType!} />
  </video>
);

export default function ImageVideo({ className, ...props }: Props) {
  const isVideo = props.resource.mimeType?.includes("video");

  return (
    <div className={className}>
      {isVideo ? <MediaVideo {...props} /> : <MediaImage {...props} />}
    </div>
  );
}
