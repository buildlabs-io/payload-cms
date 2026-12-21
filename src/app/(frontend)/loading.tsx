import { getTranslations } from "next-intl/server";

// Shapes of a page opening and a first section, so the page does not jump when it arrives.
export default async function Loading() {
  const t = await getTranslations("general");

  return (
    <div role="status" aria-busy="true" className="motion-safe:animate-pulse">
      <span className="sr-only">{t("loading")}</span>

      <div aria-hidden className="container pt-section">
        <div className="max-w-3xl">
          <div className="mb-6 h-12 w-2/3 rounded-lg bg-muted" />
          <div className="mb-3 h-5 w-full rounded-md bg-muted" />
          <div className="mb-3 h-5 w-11/12 rounded-md bg-muted" />
          <div className="mb-8 h-5 w-8/12 rounded-md bg-muted" />

          <div className="flex flex-wrap gap-3">
            <div className="h-12 w-40 rounded-full bg-muted" />
            <div className="h-12 w-32 rounded-full bg-muted" />
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="container my-section grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-border bg-card"
          >
            <div className="aspect-[40/21] bg-muted" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-2/3 rounded-md bg-muted" />
              <div className="h-4 w-full rounded-md bg-muted" />
              <div className="h-4 w-5/6 rounded-md bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
