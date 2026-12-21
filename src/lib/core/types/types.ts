import type {
  Page,
  Blog,
  Media,
  SeoMedia,
  Redirect,
  SiteSetting,
  ArchiveBlock,
  User,
} from "@/payload-types";

export enum CollectionName {
  blog = "blog",
  redirects = "redirects",
  pages = "pages",
}

export const AppConst = {
  /** On every cache entry: revalidating it refreshes the whole site. */
  CACHE_TAG_ALL: "all",
  CACHE_TAG_GENERAL: "general",
  CACHE_TAG_SITEMAP: "sitemap",
  POPUP_LAST_SHOWN_KEY: "POPUP_LAST_SHOWN_KEY",
  THEME_KEY: "payload-theme",
  A11Y_KEY: "payload-a11y",
  /** Readable marker set on admin sign-in, so only editors ask the API who is signed in. */
  EDITOR_COOKIE: "payload-editor",
} as const;

export type PropsSlug = { params: Promise<{ slug: string }> };

export type CardDocData = {
  relationTo: CollectionName;
  value:
    | Pick<Blog, "slug" | "meta" | "title">
    | Pick<Page, "slug" | "meta" | "title">;
};

export type ResolvedArchiveBlock = ArchiveBlock & { items: CardDocData[] };

export type ResolvedPageBlock =
  | Exclude<Page["layout"][number], { blockType: "archive" }>
  | ResolvedArchiveBlock;

export type ResolvedPage = Omit<Page, "layout"> & {
  layout: ResolvedPageBlock[];
};

export type MetaInput = {
  title: string;
  description: string;
  image: SeoMedia;
  path: string;
  modifiedTime?: string;
  publishedTime?: string | null;
};

export type SitemapItem = { slug: string; title: string; updatedAt: string };

export type SitemapData = {
  [CollectionName.pages]: SitemapItem[];
  [CollectionName.blog]: SitemapItem[];
};

export type DalStatic = {
  queryCollection<T>(collection: CollectionName): Promise<T[]>;
  queryMediaByIds(ids: number[]): Promise<Media[]>;
  querySeoMediaByIds(ids: number[]): Promise<SeoMedia[]>;

  queryBlogBySlug(slug: string): Promise<Blog | null>;
  queryPageBySlug(slug: string): Promise<ResolvedPage | null>;
  queryRedirectByFrom(from: string): Promise<Redirect | null>;
  resolveRedirectDestination(from: string): Promise<string | null>;

  queryCurrentUser(req: Request): Promise<User | null>;
  querySiteSettings(): Promise<SiteSetting>;
  querySitemapData(): Promise<SitemapData>;
};
