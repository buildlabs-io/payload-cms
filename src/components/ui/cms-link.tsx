import Link from "next/link";

import { buttonVariants, type ButtonProps } from "@/components/ui/button";
import { getDocPath } from "@/lib/core/utilities";
import type { Blog, Page } from "@/payload-types";
import type { ReactNode } from "react";

type CMSLinkType = {
  appearance?: "inline" | ButtonProps["variant"] | null;
  children?: ReactNode;
  className?: string;
  label?: string | null;
  newTab?: boolean | null;
  reference?: {
    relationTo: "pages" | "blog";
    value: Blog | Page | string | number;
  } | null;
  size?: ButtonProps["size"] | null;
  type?: "custom" | "reference" | null;
  url?: string | null;
};

const getLinkHref = ({
  reference,
  type,
  url,
}: Pick<CMSLinkType, "reference" | "type" | "url">) =>
  type === "reference" &&
  typeof reference?.value === "object" &&
  reference.value.slug
    ? getDocPath(reference.relationTo, reference.value.slug)
    : url;

export default function CMSLink({
  type,
  appearance,
  children,
  className,
  label,
  newTab,
  reference,
  size,
  url,
}: CMSLinkType) {
  const href = getLinkHref({ reference, type, url });

  if (!href) return null;

  const isButton = appearance && appearance !== "inline";

  return (
    <Link
      className={
        isButton
          ? buttonVariants({
              className,
              size: size ?? undefined,
              variant: appearance,
            })
          : className
      }
      href={href}
      {...(newTab && { rel: "noopener noreferrer", target: "_blank" })}
    >
      {label}
      {children}
    </Link>
  );
}
