import { getTranslations } from "next-intl/server";

import appConfig from "@/lib/core/config";
import { resolveMediaUrl } from "@/lib/core/utilities";
import type { MetaInput } from "@/lib/core/types/types";
import type { Metadata } from "next";

// A page's openGraph replaces the layout's, so both spread these.
const openGraphDefaults = {
  siteName: appConfig.SITE_NAME,
  locale: appConfig.LOCAL.locale.replace("-", "_"),
};

export const generateMetadataLayout = (): Metadata => {
  return {
    metadataBase: new URL(appConfig.BASE_URL),
    openGraph: openGraphDefaults,
    robots: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },

    verification: {
      google: appConfig.GOOGLE_SITE_VERIFICATION,
    },

    icons: {
      icon: [
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      ],
      apple: "/apple-touch-icon.png",
      other: {
        rel: "manifest",
        url: "/site.webmanifest",
      },
    },
  };
};

export const buildMetadata = ({
  title,
  description,
  image,
  path,
  modifiedTime,
  publishedTime,
}: MetaInput): Metadata => {
  if (!title) {
    return {
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const url = `${appConfig.BASE_URL}/${path}`;
  const imageUrl = resolveMediaUrl(image, "og");

  return {
    title,
    description,
    twitter: {
      title,
      description,
      images: [imageUrl],
      card: "summary_large_image",
    },
    openGraph: {
      ...openGraphDefaults,
      title,
      description,
      url,
      ...(modifiedTime && {
        type: "article",
        modifiedTime,
        ...(publishedTime && { publishedTime }),
      }),
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
        },
      ],
    },

    alternates: {
      canonical: url,
    },
  };
};

/** A missing page still gets a tab title, and is kept out of search results. */
export const notFoundMetadata = async (): Promise<Metadata> => {
  const t = await getTranslations("general");

  return {
    title: `${t("notFoundTitle")} | ${appConfig.SITE_NAME}`,
    robots: { index: false, follow: false },
  };
};
