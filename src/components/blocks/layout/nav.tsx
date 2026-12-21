import CMSLink from "@/components/ui/cms-link";
import type { FooterNavBlock as NavigationBlockProps } from "@/payload-types";

export default function Navigation({ title, links }: NavigationBlockProps) {
  return (
    <nav
      className="flex min-w-0 flex-col gap-1"
      aria-label={title ?? "Navigation"}
    >
      {title ? <h2 className="font-bold">{title}</h2> : null}
      <div className="flex flex-col items-start">
        {(links ?? []).map(({ id, link }, index) => (
          <CMSLink
            key={id ?? index}
            {...link}
            appearance="inline"
            className="inline-flex min-h-11 min-w-11 items-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
          />
        ))}
      </div>
    </nav>
  );
}
