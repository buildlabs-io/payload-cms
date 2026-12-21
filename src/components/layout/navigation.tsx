import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";

import CMSLink from "@/components/ui/cms-link";
import { cn } from "@/lib/core/utilities";
import type { SiteSetting } from "@/payload-types";

type NavItems = NonNullable<NonNullable<SiteSetting["header"]>["navItems"]>;

/** Rendered on the server; HeaderClient marks the current page with aria-current. */
export const NavLinks = ({
  className,
  navItems,
}: {
  className: string;
  navItems: NavItems;
}) =>
  navItems.map(({ id, link }, index) => (
    <CMSLink
      key={id ?? index}
      {...link}
      appearance="inline"
      className={cn(
        "transition-colors hover:text-brand aria-[current=page]:text-brand",
        className,
      )}
    />
  ));

/** Rendered on the server; HeaderClient opens and closes it. */
export const MobileMenu = ({ navItems }: { navItems: NavItems }) => {
  const t = useTranslations("general");

  return (
    <div className="lg:hidden">
      <button
        type="button"
        data-menu-open
        aria-haspopup="dialog"
        aria-label={t("openMenu")}
        className="icon-button"
      >
        <Menu className="size-5" />
      </button>

      <dialog id="mobile-menu" aria-label={t("menu")} className="mobile-menu">
        <button
          type="button"
          data-menu-close
          aria-label={t("closeMenu")}
          className="icon-button"
        >
          <X className="size-5" />
        </button>

        <nav
          data-nav
          className="mt-6 flex flex-1 flex-col border-t border-border"
        >
          <NavLinks
            className="flex min-h-14 items-center border-b border-border text-xl font-bold"
            navItems={navItems}
          />
        </nav>
      </dialog>
    </div>
  );
};
