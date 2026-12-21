import {
  LinkJSXConverter,
  RichText as ConvertRichText,
} from "@payloadcms/richtext-lexical/react";

import BannerBlock from "@/components/blocks/Banner/Component";
import CallToActionBlock from "@/components/blocks/CallToAction/Component";
import CodeBlock from "@/components/blocks/Code/Component";
import FaqBlock from "@/components/blocks/Faqs/Component";
import MediaBlock from "@/components/blocks/MediaBlock/Component";
import { cn, extractNodesText, getHeadingId } from "@/lib/core/utilities";
import type {
  BannerBlock as BannerBlockProps,
  CallToActionBlock as CTABlockProps,
  CodeBlock as CodeBlockProps,
  FaqsBlock as FaqsBlockProps,
  MediaBlock as MediaBlockProps,
} from "@/payload-types";
import type {
  DefaultNodeTypes,
  DefaultTypedEditorState,
  SerializedBlockNode,
  SerializedLinkNode,
} from "@payloadcms/richtext-lexical";
import type { JSXConvertersFunction } from "@payloadcms/richtext-lexical/react";
import type { HTMLAttributes } from "react";

type NodeTypes =
  | DefaultNodeTypes
  | SerializedBlockNode<
      | CTABlockProps
      | MediaBlockProps
      | BannerBlockProps
      | CodeBlockProps
      | FaqsBlockProps
    >;

// Amounts such as "1,500–6,000 ₪" stay on one line in narrow tables.
const AMOUNT_PATTERN = /^[\d\s.,–%₪]+$/;

const internalDocToHref = ({ linkNode }: { linkNode: SerializedLinkNode }) => {
  const { value, relationTo } = linkNode.fields.doc!;
  if (typeof value !== "object") {
    throw new Error("Expected value to be an object");
  }
  const slug = value.slug;
  return relationTo === "blog" ? `/blog/${slug}` : `/${slug}`;
};

const jsxConverters: JSXConvertersFunction<NodeTypes> = ({
  defaultConverters,
}) => ({
  ...defaultConverters,
  ...LinkJSXConverter({ internalDocToHref }),
  heading: ({ node, nodesToJSX }) => {
    const Heading = node.tag;
    const id =
      node.tag === "h2"
        ? getHeadingId(extractNodesText(node.children))
        : undefined;

    return <Heading id={id}>{nodesToJSX({ nodes: node.children })}</Heading>;
  },
  // The default table converters hardcode inline borders and padding.
  table: ({ node, nodesToJSX }) => (
    <div className="rich-table not-prose">
      <table>
        <tbody>{nodesToJSX({ nodes: node.children })}</tbody>
      </table>
    </div>
  ),
  tablecell: ({ node, nodesToJSX }) => {
    const children = nodesToJSX({ nodes: node.children });
    const span = { colSpan: node.colSpan, rowSpan: node.rowSpan };
    if (!node.headerState) {
      const isAmount = AMOUNT_PATTERN.test(extractNodesText(node.children));
      return (
        <td className={isAmount ? "whitespace-nowrap" : undefined} {...span}>
          {children}
        </td>
      );
    }

    const isColumnTitle = node.headerState !== 2;
    return (
      <th scope={isColumnTitle ? "col" : "row"} {...span}>
        {children}
      </th>
    );
  },
  blocks: {
    banner: ({ node }) => <BannerBlock {...node.fields} />,
    mediaBlock: ({ node }) => (
      <MediaBlock {...node.fields} enableGutter={false} />
    ),
    code: ({ node }) => <CodeBlock {...node.fields} />,
    cta: ({ node }) => <CallToActionBlock {...node.fields} />,
    faqs: ({ node }) => (
      <div className="not-prose">
        <FaqBlock {...node.fields} enableGutter={false} />
      </div>
    ),
  },
});

type Props = {
  data: DefaultTypedEditorState;
  enableGutter?: boolean;
  enableProse?: boolean;
} & HTMLAttributes<HTMLDivElement>;

export default function RichText({
  className,
  enableProse = true,
  enableGutter = true,
  ...rest
}: Props) {
  return (
    <ConvertRichText
      converters={jsxConverters}
      className={cn(
        "payload-richtext",
        enableGutter && "container",
        enableProse && "prose md:prose-md dark:prose-invert",
        // Standalone text keeps a readable line; text inside a layout takes the layout's width.
        enableGutter && enableProse && "max-w-prose",
        className,
      )}
      {...rest}
    />
  );
}
