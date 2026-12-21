import RichText from "@/components/ui/rich-text";
import { cn } from "@/lib/core/utilities";
import type { BannerBlock as BannerBlockProps } from "@/payload-types";

const styleClasses: Record<BannerBlockProps["style"], string> = {
  info: "border-border bg-card",
  error: "border-error bg-error/30",
  success: "border-success bg-success/30",
  warning: "border-warning bg-warning/30",
};

export default function BannerBlock({ content, style }: BannerBlockProps) {
  return (
    <div
      className={cn(
        "my-8 flex w-full items-center rounded-2xl border px-6 py-4",
        styleClasses[style],
      )}
    >
      <RichText data={content} enableGutter={false} enableProse={false} />
    </div>
  );
}
