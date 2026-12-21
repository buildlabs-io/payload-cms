import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { buttonVariants } from "@/components/ui/button";
import { notFoundMetadata } from "@/lib/seo/metadata";

export const generateMetadata = notFoundMetadata;

export default async function NotFound() {
  const t = await getTranslations("general");

  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center py-section text-center">
      <h1 className="text-[clamp(5rem,4rem+6vw,8rem)] leading-none font-bold tracking-tight text-brand tabular-nums">
        404
      </h1>
      <p className="mt-4 max-w-[40ch] text-lg text-pretty text-muted-foreground">
        {t("pageNotFound")}
      </p>

      <Link
        className={buttonVariants({ className: "mt-8", size: "lg" })}
        href="/"
      >
        {t("goHome")}
      </Link>
    </div>
  );
}
