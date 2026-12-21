import BannerBlock from "@/components/blocks/Banner/Component";
import ContentBlock from "@/components/blocks/Content/Component";
import RichTextBlock from "@/components/blocks/Content/rich-text-block";
import HtmlEmbedBlock from "@/components/blocks/HtmlEmbed/Component";
import Icons from "@/components/blocks/layout/icons";
import Navigation from "@/components/blocks/layout/nav";
import ThemeToggle from "@/components/blocks/layout/theme-toggle";
import MediaBlock from "@/components/blocks/MediaBlock/Component";
import type { BlockComponents } from "@/components/blocks/block-list";
import type { SiteSetting } from "@/payload-types";

type ListItem<T> =
  NonNullable<T> extends readonly (infer Item)[] ? Item : never;

/**
 * The base list: the blocks the header, footer and popup can hold. Every page loads it, so it stays small;
 * `pageBlocks` extends it with the blocks only pages use.
 */
export const baseBlocks = {
  banner: BannerBlock,
  content: ContentBlock,
  footerIcons: Icons,
  footerNav: Navigation,
  headerIcons: Icons,
  htmlEmbed: HtmlEmbedBlock,
  mediaBlock: MediaBlock,
  richText: RichTextBlock,
  themeToggle: ThemeToggle,
} satisfies BlockComponents<
  | ListItem<NonNullable<SiteSetting["header"]>["blocks"]>
  | ListItem<NonNullable<SiteSetting["footer"]>["blocks"]>
  | ListItem<NonNullable<SiteSetting["popup"]>["content"]>
>;
