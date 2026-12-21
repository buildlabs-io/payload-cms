import ArchiveBlock from "@/components/blocks/ArchiveBlock/Component";
import { baseBlocks } from "@/components/blocks/base-blocks";
import CallToActionBlock from "@/components/blocks/CallToAction/Component";
import FaqBlock from "@/components/blocks/Faqs/Component";
import FormBlock from "@/components/blocks/Form/component";
import GalleryBlock from "@/components/blocks/Gallery/Component";
import HtmlEmbedBlock from "@/components/blocks/HtmlEmbed/Component";
import type { BlockComponents } from "@/components/blocks/block-list";
import type { ResolvedPageBlock } from "@/lib/core/types/types";
import type { HtmlEmbedBlock as HtmlEmbedProps } from "@/payload-types";

/** The base list plus the blocks only pages use, kept out of the code every page loads. */
export const pageBlocks = {
  ...baseBlocks,
  archive: ArchiveBlock,
  cta: CallToActionBlock,
  faqs: FaqBlock,
  formBlock: FormBlock,
  gallery: GalleryBlock,
  // On a page an embed sits in the page container; in the header, footer and popup it fills its place.
  htmlEmbed: (block: HtmlEmbedProps) => (
    <div className="container my-section">
      <HtmlEmbedBlock {...block} />
    </div>
  ),
} satisfies BlockComponents<ResolvedPageBlock>;
