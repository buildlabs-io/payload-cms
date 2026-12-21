import { clsx } from "clsx";

import appConfig from "@/lib/core/config";
import { CollectionName } from "@/lib/core/types/types";
import type { ResolvedPage } from "@/lib/core/types/types";
import type {
  GalleryMedia,
  Media,
  RichTextBlock,
  SeoMedia,
} from "@/payload-types";

export type MediaVariant = "og" | "card" | "gallery";
export type UploadMedia = Media | SeoMedia | GalleryMedia;

type SizedVariant = {
  url?: string | null;
  width?: number | null;
  height?: number | null;
};

export const getSizedVariant = (
  media: UploadMedia,
  variant?: MediaVariant,
): SizedVariant | undefined => {
  if (!media || !variant || !("sizes" in media)) return undefined;
  return (
    (media.sizes as Partial<Record<MediaVariant, SizedVariant | null>>)?.[
      variant
    ] ?? undefined
  );
};

export const resolveMediaUrl = (media: UploadMedia, variant?: MediaVariant) => {
  if (!media) return "";

  const sizedUrl = getSizedVariant(media, variant)?.url;
  const url = sizedUrl || media.url!;
  return url.startsWith("http") || url.startsWith("/")
    ? url
    : `${appConfig.SERVER_URL}${url}`;
};

/** Empty text is sent as null, so a collection can tell "not filled in" from a value. */
export const postJson = async (url: string, body: Record<string, unknown>) => {
  const res = await fetch(`${appConfig.SERVER_URL}/api/${url}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(
      Object.fromEntries(
        Object.entries(body).map(([key, value]) => [
          key,
          typeof value === "string" ? value.trim() || null : value,
        ]),
      ),
    ),
  });

  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
};

const safeDecodeSlug = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

export const getDecodedSlug = async (
  params: Promise<{ slug: string }>,
): Promise<string> => {
  const { slug } = await params;
  return safeDecodeSlug(slug ?? appConfig.HOME_SLUG);
};

export const getRevalidateTag = (input: string) => {
  const encoded = encodeURIComponent(input).replace(/,/g, "%2C");
  return encoded.length > 250 ? encoded.slice(0, 250) : encoded;
};

/**
 * Joins class names. It does not resolve conflicts: a component never gets two classes for the same
 * property, so the last one would not reliably win. Give the component a prop instead.
 */
export const cn = clsx;

/** A page or article's address on the site; the home page is "/". */
export const getDocPath = (collection: string, slug: string) =>
  collection === CollectionName.pages
    ? `/${slug === appConfig.HOME_SLUG ? "" : slug}`
    : `/${collection}/${slug}`;

export const extractNodesText = (
  nodes: RichTextBlock["content"]["root"]["children"],
): string => {
  let result = "";

  for (const node of nodes) {
    if (typeof node.text === "string") {
      result += node.text + " ";
    }

    if (Array.isArray(node.children)) {
      result += extractNodesText(node.children);
    }
  }

  return result;
};

export const extractRichTextText = (
  content: RichTextBlock["content"],
): string => {
  if (!content?.root?.children) return "";

  return extractNodesText(content.root.children).trim();
};

/** The id of a heading in the page, so that links can point to it. */
export const getHeadingId = (text: string) =>
  text
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

const hasH1 = (content?: RichTextBlock["content"] | null) =>
  content?.root.children.some((node) => node.tag === "h1") ?? false;

/** True when the hero or a content block already renders the page's H1. */
export const rendersOwnH1 = ({
  hero,
  layout,
}: Pick<ResolvedPage, "hero" | "layout">) =>
  (hero.type !== "none" && hasH1(hero.richText)) ||
  layout.some((block) => {
    switch (block.blockType) {
      case "archive":
        return hasH1(block.introContent);
      case "content":
        return block.columns?.some((column) => hasH1(column.richText));
      case "formBlock":
        return Boolean(block.enableIntro) && hasH1(block.introContent);
      case "richText":
        return hasH1(block.content);
      default:
        return false;
    }
  });

const rtf = new Intl.RelativeTimeFormat(appConfig.LOCAL.locale, {
  numeric: "auto",
});

export const formatDate = {
  relativeTime: (iso: string) => {
    const diffMs = Date.now() - new Date(iso).getTime();
    const minutes = diffMs / 60000;
    const hours = diffMs / 3600000;
    const days = diffMs / 86400000;

    if (Math.abs(minutes) < 60)
      return rtf.format(-Math.round(minutes), "minute");

    if (Math.abs(hours) < 24) return rtf.format(-Math.round(hours), "hour");

    if (Math.abs(days) < 30) return rtf.format(-Math.round(days), "day");

    return new Date(iso).toLocaleDateString(appConfig.LOCAL.locale, {
      timeZone: appConfig.LOCAL.tz,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  },

  dayMonthYear: (iso: string) =>
    new Date(iso).toLocaleDateString(appConfig.LOCAL.locale, {
      timeZone: appConfig.LOCAL.tz,
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
};

type AnyRecord = Record<string, unknown>;

const isObject = (value: unknown): value is AnyRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const deepMerge = <T extends AnyRecord, R extends AnyRecord>(
  target: T,
  source: R,
): T & R => {
  const output: AnyRecord = { ...target };

  for (const [key, value] of Object.entries(source)) {
    const current = output[key];
    output[key] =
      isObject(current) && isObject(value) ? deepMerge(current, value) : value;
  }

  return output as T & R;
};

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    ttq?: { track: (name: string) => void };
    gtag?: (...args: unknown[]) => void;
  }
}

/** Sends a named event to every ad pixel that loaded (see layout/analytics.tsx). */
export const trackPixelEvent = (name: string) => {
  if (process.env.NODE_ENV === "development") return;

  if (typeof window.fbq === "function") {
    window.fbq("trackCustom", name);
  }

  if (typeof window.ttq !== "undefined") {
    window.ttq.track(name);
  }

  if (typeof window.gtag === "function") {
    window.gtag("event", name);
  }
};
