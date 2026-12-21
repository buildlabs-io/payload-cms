import { baseBlocks } from "@/components/blocks/base-blocks";
import type { ReactNode } from "react";

type Block = { blockType: string; id?: string | null };

// Every block component takes its own block's fields; the list only knows them by type name.
type BlockComponent = (props: never) => ReactNode | Promise<ReactNode>;

/** A component for every block type in T: the CMS cannot hold a block that has nothing to render it. */
export type BlockComponents<T extends Block> = Record<
  T["blockType"],
  BlockComponent
>;

/**
 * Renders each block with the component its map gives for its type.
 * Uses `baseBlocks` (header, footer, popup) unless given another map, such as `pageBlocks` for pages.
 */
export default function BlockList<T extends Block>({
  blocks,
  components = baseBlocks,
}: {
  blocks: readonly T[] | null | undefined;
  components?: Partial<Record<string, BlockComponent>>;
}) {
  if (!blocks?.length) return null;

  return blocks.map((block, index) => {
    const Block = components[block.blockType] as
      ((props: T) => ReactNode) | undefined;
    if (!Block) return null;

    return (
      <div data-block-type={block.blockType} key={block.id ?? index}>
        <Block {...block} />
      </div>
    );
  });
}
