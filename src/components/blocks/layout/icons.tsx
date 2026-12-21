import CMSLink from "@/components/ui/cms-link";
import { cn } from "@/lib/core/utilities";
import type { FooterIconsBlock as IconsBlockProps } from "@/payload-types";

type IconItem = NonNullable<IconsBlockProps["items"]>[number];
type IconColor = NonNullable<IconItem["color"]>;

const iconColorClasses: Record<IconColor, string> = {
  neutral: "text-foreground",
  black: "text-foreground",
  blue: "text-blue-700 dark:text-blue-300",
  green: "text-emerald-700 dark:text-emerald-300",
  rose: "text-rose-700 dark:text-rose-300",
  amber: "text-amber-800 dark:text-amber-300",
  violet: "text-violet-700 dark:text-violet-300",
};

export default function Icons({ title, items }: IconsBlockProps) {
  if (!items?.length) return null;

  return (
    <div className="flex flex-col gap-3">
      {title ? <h2 className="font-bold">{title}</h2> : null}
      <div className="flex flex-wrap items-center gap-2">
        {items.map(({ id, svg, color, link }, index) => (
          <CMSLink
            key={id ?? index}
            {...link}
            label=""
            appearance="inline"
            className={cn("icon-button", iconColorClasses[color ?? "neutral"])}
          >
            <svg
              aria-hidden="true"
              className="size-5 fill-current"
              viewBox={svg.viewBox}
            >
              <path d={svg.path} />
            </svg>
            <span className="sr-only">{link.label}</span>
          </CMSLink>
        ))}
      </div>
    </div>
  );
}
