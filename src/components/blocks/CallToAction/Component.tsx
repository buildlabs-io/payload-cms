import CMSLink from "@/components/ui/cms-link";
import RichText from "@/components/ui/rich-text";
import type { CallToActionBlock as CTABlockProps } from "@/payload-types";

export default function CallToActionBlock({ links, richText }: CTABlockProps) {
  return (
    <section className="container my-section">
      <div className="cta-panel">
        {richText && (
          <RichText
            className="section-intro max-w-2xl"
            data={richText}
            enableGutter={false}
          />
        )}
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:flex-wrap md:flex-col">
          {(links ?? []).map(({ id, link }, index) => (
            <CMSLink key={id ?? index} size="lg" {...link} />
          ))}
        </div>
      </div>
    </section>
  );
}
