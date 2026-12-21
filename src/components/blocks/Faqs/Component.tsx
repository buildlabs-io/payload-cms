import { Plus } from "lucide-react";

import { JsonLd } from "@/components/shared/elements-ssr";
import { cn } from "@/lib/core/utilities";
import { createJsonLdFaq } from "@/lib/seo/jsonld";
import type { FaqsBlock as FaqBlockProps } from "@/payload-types";

export default function FaqBlock({
  enableGutter = true,
  faqs,
  title,
}: FaqBlockProps & { enableGutter?: boolean }) {
  if (!faqs?.length) return null;

  return (
    <>
      <JsonLd data={createJsonLdFaq(faqs, title || "")} />
      <section
        className={
          enableGutter ? "split container my-section" : "mt-12 text-foreground"
        }
      >
        {title && (
          <h2
            className={cn(
              "section-title",
              enableGutter ? "split-aside" : "text-2xl",
            )}
          >
            {title}
          </h2>
        )}

        {/* Ruled rows rather than boxes: a list of questions, not a set of cards. */}
        <div className="border-t border-border">
          {faqs.map(({ answer, id, question }, index) => (
            <details
              key={id ?? index}
              className="faq-item group border-b border-border"
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-md py-4 transition-colors hover:text-brand [&::-webkit-details-marker]:hidden">
                <h3 className="text-lg leading-snug font-bold text-pretty">
                  {question}
                </h3>
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-brand transition-colors group-open:border-brand">
                  <Plus className="size-4 group-open:rotate-45 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-(--ease-out-strong)" />
                </span>
              </summary>
              <p className="max-w-[65ch] pe-13 pb-6 leading-7 text-muted-foreground">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
