import RichText from "@/components/ui/rich-text";
import type { RichTextBlock } from "@/payload-types";

export default function RichTextBlockComponent({ content }: RichTextBlock) {
  return <RichText className="my-section" data={content} />;
}
