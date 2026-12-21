import { draftMode } from "next/headers";

import appConfig from "@/lib/core/config";
import BaseDal from "@/lib/core/dal/base-dal";
import {
  AppConst,
  CollectionName,
  type ResolvedPage,
  type SitemapData,
  type SitemapItem,
} from "@/lib/core/types/types";
import { getRevalidateTag } from "@/lib/core/utilities";
import type {
  Media,
  SeoMedia,
  Page,
  Blog,
  Redirect,
  SiteSetting,
  User,
} from "@/payload-types";

type FetchApiOptions = {
  tag?: string;
  params?: Record<string, string | number | boolean | null | undefined>;
  select?: Record<string, true | Record<string, true>>;
  expect?: "docs" | "first" | "json";
  req?: Request;
};

export default class Api extends BaseDal {
  private static buildApiUrl(
    path: string,
    params?: Record<string, string | number | boolean | null | undefined>,
    select?: Record<string, true | Record<string, true>>,
  ) {
    const qs = new URLSearchParams();

    qs.set("pagination", "false");

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null) continue;
        qs.set(key, String(value));
      }
    }

    if (select) {
      for (const [key, value] of Object.entries(select)) {
        if (value === true) {
          qs.set(`select[${key}]`, "true");
          continue;
        }

        for (const [nestedKey, nestedValue] of Object.entries(value)) {
          if (!nestedValue) continue;
          qs.set(`select[${key}][${nestedKey}]`, "true");
        }
      }
    }

    if (!qs.has("limit")) {
      qs.set("limit", "100");
    }

    return `${appConfig.SERVER_URL}/api/${path}${qs.toString() ? `?${qs.toString()}` : ""}`;
  }

  private static async parseApiResponse<T>(
    res: Response,
    url: string,
    expect?: "docs" | "first" | "json",
  ): Promise<T> {
    if (!res.ok) {
      throw new Error(`fetchApi failed: ${res.status} ${url}`);
    }

    const json = await res.json();

    if (expect === "json") {
      return json as T;
    }

    if (expect === "first") {
      return (json.docs?.[0] ?? null) as T;
    }

    return (json.docs ?? []) as T;
  }

  private static async fetchApi<T>(
    path: string,
    { tag, params, select, expect, req }: FetchApiOptions = {},
  ): Promise<T> {
    const url = Api.buildApiUrl(path, params, select);
    const cookie = req?.headers.get("cookie") ?? "";

    if (!tag) {
      const res = await fetch(url, {
        cache: "no-store",
        headers: cookie ? { cookie } : undefined,
      });

      return Api.parseApiResponse<T>(res, url, expect);
    }

    const key = `${path}-${expect ?? "docs"}-${JSON.stringify(params ?? {})}-${JSON.stringify(select ?? {})}`;

    const res = await fetch(url, {
      cache: "force-cache",
      next: {
        tags: [getRevalidateTag(tag), AppConst.CACHE_TAG_ALL],
      },
    });

    return Api.parseApiResponse<T>(res, key, expect);
  }

  static async queryCurrentUser(req: Request): Promise<User | null> {
    try {
      return await Api.fetchApi<User | null>("users/me", {
        expect: "json",
        req,
      });
    } catch {
      return null;
    }
  }

  private static queryByIds<T>(
    collection: string,
    ids: number[],
  ): Promise<T[]> {
    const uniqueIds = Array.from(new Set(ids)).sort((a, b) => a - b);

    if (!uniqueIds.length) {
      return Promise.resolve([]);
    }

    return Api.fetchApi<T[]>(collection, {
      params: {
        depth: 0,
        limit: 0,
        "where[id][in]": uniqueIds.join(","),
      },
      expect: "docs",
      tag: AppConst.CACHE_TAG_GENERAL,
    });
  }

  static queryMediaByIds(ids: number[]): Promise<Media[]> {
    return Api.queryByIds<Media>("media", ids);
  }

  static querySeoMediaByIds(ids: number[]): Promise<SeoMedia[]> {
    return Api.queryByIds<SeoMedia>("seo-media", ids);
  }

  static queryCollection<T>(collection: CollectionName): Promise<T[]> {
    return Api.fetchApi<T[]>(`${collection}`, {
      params: {
        depth: 1,
        limit: 0,
        sort: "-publishedAt",
        "where[_status][equals]": "published",
      },
      select: {
        title: true,
        slug: true,
        meta: true,
      },
      expect: "docs",
      tag: AppConst.CACHE_TAG_SITEMAP,
    });
  }

  static async queryRedirectByFrom(from: string): Promise<Redirect | null> {
    return Api.fetchApi<Redirect | null>(`${CollectionName.redirects}`, {
      params: {
        depth: 1,
        limit: 1,
        "where[from][equals]": from,
      },
      select: {
        to: {
          url: true,
          reference: true,
        },
      },
      expect: "first",
      tag: `${CollectionName.redirects}-${from}`,
    });
  }

  private static async getBySlug<T>(
    collection: CollectionName,
    slug: string,
    depth = 0,
    select?: Record<string, true>,
  ): Promise<T | null> {
    // An editor previewing a draft sees the latest version, uncached.
    const { isEnabled: draft } = await draftMode();

    return Api.fetchApi<T | null>(`${collection}`, {
      params: {
        depth,
        limit: 1,
        draft: draft ? "true" : "false",
        "where[and][0][slug][equals]": slug,
        ...(draft ? {} : { "where[and][1][_status][equals]": "published" }),
      },
      select,
      expect: "first",
      ...(draft ? {} : { tag: `${collection}-${slug}` }),
    });
  }

  static queryBlogBySlug(slug: string): Promise<Blog | null> {
    return Api.getBySlug<Blog>(CollectionName.blog, slug, 2, {
      slug: true,
      title: true,
      heroImage: true,
      content: true,
      meta: true,
      author: true,
      readTime: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
      relatedArticles: true,
      comments: true,
    });
  }

  static async queryPageBySlug(slug: string): Promise<ResolvedPage | null> {
    const page = await Api.getBySlug<Page>(CollectionName.pages, slug, 1, {
      slug: true,
      title: true,
      hero: true,
      layout: true,
      meta: true,
      createdAt: true,
      updatedAt: true,
    });

    if (!page) return null;

    return { ...page, layout: await Api.resolvePageLayout(page.layout) };
  }

  private static fetchSlugs(
    collection: CollectionName,
  ): Promise<SitemapItem[]> {
    return Api.fetchApi<SitemapItem[]>(`${collection}`, {
      params: {
        depth: 0,
        limit: 0,
        sort: "-updatedAt",
        "where[_status][equals]": "published",
      },
      select: {
        slug: true,
        title: true,
        updatedAt: true,
      },
      expect: "docs",
      tag: AppConst.CACHE_TAG_SITEMAP,
    });
  }

  static async querySitemapData(): Promise<SitemapData> {
    const [pages, blog] = await Promise.all([
      Api.fetchSlugs(CollectionName.pages),
      Api.fetchSlugs(CollectionName.blog),
    ]);

    return { pages, blog };
  }

  static querySiteSettings(): Promise<SiteSetting> {
    return Api.fetchApi<SiteSetting>("globals/site-settings", {
      params: {
        depth: 2,
      },
      expect: "json",
      tag: AppConst.CACHE_TAG_GENERAL,
    });
  }
}
