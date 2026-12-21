"use client";

import { RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";

import Button from "@/components/ui/button";

// Same frame as the 404 page, so both dead ends look like one family.
export default function Error({ reset }: { reset: () => void }) {
  const t = useTranslations("general");

  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center py-section text-center">
      <div role="alert">
        <h1 className="page-title">{t("somethingWentWrongTitle")}</h1>
        <p className="mx-auto mt-4 max-w-[40ch] text-lg text-pretty text-muted-foreground">
          {t("somethingWentWrongDescription")}
        </p>
      </div>

      <Button onClick={reset} size="lg" className="mt-8">
        <RotateCcw aria-hidden className="size-5" />
        {t("tryAgain")}
      </Button>
    </div>
  );
}
