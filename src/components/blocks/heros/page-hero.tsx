import CMSLink from "@/components/ui/cms-link";
import ImageVideo from "@/components/ui/image-video";
import RichText from "@/components/ui/rich-text";
import type { Page } from "@/payload-types";

type Hero = Page["hero"];

const HeroLinks = ({ links }: Pick<Hero, "links">) => {
  if (!links?.length) return null;

  return (
    <ul className="mt-8 flex flex-wrap gap-3">
      {links.map(({ id, link }, index) => (
        <li key={id ?? index}>
          <CMSLink size="lg" {...link} />
        </li>
      ))}
    </ul>
  );
};

const LowImpactHero = ({ richText }: Hero) => (
  <div className="container pt-section">
    {richText && (
      <RichText
        className="max-w-[48rem]"
        data={richText}
        enableGutter={false}
      />
    )}
  </div>
);

const MediumImpactHero = ({ links, media, richText }: Hero) => {
  return (
    <div className="container pt-section">
      {richText && <RichText data={richText} enableGutter={false} />}
      <HeroLinks links={links} />

      {media && typeof media === "object" && (
        <ImageVideo
          className="mt-10 overflow-hidden rounded-2xl border border-border"
          imgClassName="h-auto w-full"
          priority
          resource={media}
        />
      )}
    </div>
  );
};

const HighImpactHero = ({ links, media, richText }: Hero) => {
  return (
    <div
      data-theme="dark"
      className="band relative isolate flex flex-col-reverse overflow-hidden border-t-0 lg:block"
    >
      {media && typeof media === "object" && (
        // Under the text on mobile, behind it on desktop.
        <div className="relative aspect-[3/2] lg:absolute lg:inset-y-0 lg:left-0 lg:-z-10 lg:aspect-auto lg:w-full">
          <ImageVideo
            fill
            className="absolute inset-y-0 left-0 w-full lg:w-[92%]"
            imgClassName="object-cover object-left"
            priority
            resource={media}
            size="100vw"
          />
          {/* Keeps the text side dark, whatever image is uploaded. */}
          <div className="absolute inset-0 bg-linear-to-b from-band to-transparent to-40% lg:from-36% lg:to-62% ltr:lg:bg-linear-to-r rtl:lg:bg-linear-to-l" />
        </div>
      )}

      <div className="container flex items-center pt-14 pb-6 lg:min-h-[min(46rem,88svh)] lg:py-16">
        <div className="max-w-xl">
          {richText && (
            <RichText
              className="hero-text is-display check-list"
              data={richText}
              enableGutter={false}
            />
          )}
          <HeroLinks links={links} />
        </div>
      </div>
    </div>
  );
};

const heroes = {
  highImpact: HighImpactHero,
  lowImpact: LowImpactHero,
  mediumImpact: MediumImpactHero,
};

export default function PageHero(props: Hero) {
  if (props.type === "none") return null;

  const HeroToRender = heroes[props.type];

  return <HeroToRender {...props} />;
}
