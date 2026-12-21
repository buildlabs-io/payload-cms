import { randomBytes } from "node:crypto";

type RichTextDirection = "ltr" | "rtl";

type RichTextNode = {
  type: string;
  version: number;
  [key: string]: unknown;
};

type MakeRichTextOptions = {
  direction?: RichTextDirection;
};

type RichTextListType = "bullet" | "number";

type SeedFaqs = {
  title: string;
  items: { question: string; answer: string }[];
};

const BOLD_FORMAT = 1;
const INLINE_PATTERN = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
const TABLE_DIVIDER_PATTERN = /^\|(?:\s*:?-+:?\s*\|)+$/;

const makeId = () => randomBytes(12).toString("hex");

const getDirection = (text: string): RichTextDirection =>
  /[\u0590-\u05ff]/.test(text) ? "rtl" : "ltr";

const makeTextNode = (text: string, format = 0): RichTextNode => ({
  type: "text",
  detail: 0,
  format,
  mode: "normal",
  style: "",
  text,
  version: 1,
});

const makeLink = (text: string, url: string, format: number): RichTextNode => ({
  type: "link",
  id: makeId(),
  children: [makeTextNode(text, format)],
  direction: getDirection(text),
  fields: {
    linkType: "custom",
    newTab: /^https?:\/\//.test(url),
    url,
  },
  format: "",
  indent: 0,
  version: 3,
});

const makeInlineNodes = (text: string, format = 0): RichTextNode[] => {
  const nodes: RichTextNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_PATTERN)) {
    const [source, bold, linkText, url] = match;

    if (match.index > lastIndex) {
      nodes.push(makeTextNode(text.slice(lastIndex, match.index), format));
    }

    if (bold) nodes.push(...makeInlineNodes(bold, format | BOLD_FORMAT));
    else nodes.push(makeLink(linkText, url, format));

    lastIndex = match.index + source.length;
  }

  if (lastIndex < text.length) {
    nodes.push(makeTextNode(text.slice(lastIndex), format));
  }

  return nodes;
};

const makeParagraph = (
  text: string,
  direction: RichTextDirection,
): RichTextNode => ({
  type: "paragraph",
  children: makeInlineNodes(text),
  direction,
  format: "",
  indent: 0,
  textFormat: 0,
  textStyle: "",
  version: 1,
});

const makeHeading = (
  text: string,
  level: number,
  direction: RichTextDirection,
): RichTextNode => ({
  type: "heading",
  children: makeInlineNodes(text),
  direction,
  format: "",
  indent: 0,
  tag: `h${Math.min(Math.max(level, 1), 4)}`,
  version: 1,
});

const makeList = (
  items: string[],
  direction: RichTextDirection,
  listType: RichTextListType,
): RichTextNode => ({
  type: "list",
  children: items.map((item, index) => ({
    type: "listitem",
    children: makeInlineNodes(item),
    direction,
    format: "",
    indent: 0,
    value: index + 1,
    version: 1,
  })),
  direction,
  format: "",
  indent: 0,
  listType,
  start: 1,
  tag: listType === "number" ? "ol" : "ul",
  version: 1,
});

// The first row and the first column are headers.
const makeTable = (
  rows: string[][],
  direction: RichTextDirection,
): RichTextNode => ({
  type: "table",
  children: rows.map((cells, rowIndex) => ({
    type: "tablerow",
    children: cells.map((cell, columnIndex) => ({
      type: "tablecell",
      backgroundColor: null,
      children: [makeParagraph(cell, direction)],
      colSpan: 1,
      direction,
      format: "",
      headerState: (rowIndex === 0 ? 1 : 0) + (columnIndex === 0 ? 2 : 0),
      indent: 0,
      rowSpan: 1,
      version: 1,
    })),
    direction,
    format: "",
    indent: 0,
    version: 1,
  })),
  direction,
  format: "",
  indent: 0,
  version: 1,
});

const makeFaqsBlock = ({ title, items }: SeedFaqs): RichTextNode => ({
  type: "block",
  fields: {
    id: makeId(),
    blockName: "",
    blockType: "faqs",
    title,
    faqs: items.map((item) => ({ id: makeId(), ...item })),
  },
  format: "",
  version: 2,
});

/**
 * Converts seed text into Payload Lexical rich text.
 *
 * Each non-empty line becomes a paragraph. Markdown-style headings (`#`),
 * consecutive bullet (`- `) or numbered (`1. `) lines, and table rows
 * (`| a | b |`) become Lexical nodes. Text can hold `**bold**` and
 * `[links](/path)`.
 */
export function makeRichText(text: string, options: MakeRichTextOptions = {}) {
  const direction = options.direction ?? getDirection(text);
  const children: RichTextNode[] = [];
  let listItems: string[] = [];
  let listType: RichTextListType | null = null;
  let tableRows: string[][] = [];

  const flushList = () => {
    if (listItems.length === 0 || !listType) return;

    children.push(makeList(listItems, direction, listType));
    listItems = [];
    listType = null;
  };

  const flushTable = () => {
    if (tableRows.length === 0) return;

    children.push(makeTable(tableRows, direction));
    tableRows = [];
  };

  for (const rawLine of text.replace(/\r\n?/g, "\n").split("\n")) {
    const line = rawLine.trim();

    if (line.startsWith("|") && line.endsWith("|")) {
      flushList();
      if (!TABLE_DIVIDER_PATTERN.test(line)) {
        tableRows.push(
          line
            .slice(1, -1)
            .split("|")
            .map((cell) => cell.trim()),
        );
      }
      continue;
    }

    flushTable();

    if (!line) {
      flushList();
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      flushList();
      children.push(makeHeading(heading[2], heading[1].length, direction));
      continue;
    }

    const bulletItem = line.match(/^[-*]\s+(.+)$/);
    const numberedItem = line.match(/^\d+[.)]\s+(.+)$/);

    if (bulletItem || numberedItem) {
      const nextListType: RichTextListType = numberedItem ? "number" : "bullet";

      if (listType && listType !== nextListType) flushList();
      listType = nextListType;
      listItems.push((bulletItem?.[1] ?? numberedItem?.[1] ?? "").trim());
      continue;
    }

    flushList();
    children.push(makeParagraph(line, direction));
  }

  flushList();
  flushTable();

  return {
    root: {
      type: "root",
      children,
      direction,
      format: "" as const,
      indent: 0,
      version: 1,
    },
  };
}

/**
 * Recursively expands `{ "__richText": "..." }` values in seed fixtures.
 * An optional `faqs` next to it is added as a FAQ block at the end of the text.
 */
export function hydrateSeedRichText<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => hydrateSeedRichText(item)) as T;
  }

  if (!value || typeof value !== "object") return value;

  const record = value as Record<string, unknown>;
  if (typeof record.__richText === "string") {
    const direction =
      record.direction === "ltr" || record.direction === "rtl"
        ? record.direction
        : undefined;

    const richText = makeRichText(record.__richText, { direction });
    if (record.faqs) {
      richText.root.children.push(makeFaqsBlock(record.faqs as SeedFaqs));
    }

    return richText as T;
  }

  return Object.fromEntries(
    Object.entries(record).map(([key, item]) => [
      key,
      hydrateSeedRichText(item),
    ]),
  ) as T;
}
