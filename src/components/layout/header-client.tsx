"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import Popup, { type PopupProps } from "@/components/layout/popup";
import { AppConst } from "@/lib/core/types/types";
import useAccessibility from "@/lib/providers/accessibility";
import useThemeToggle from "@/lib/providers/theme";

// The admin bar and live preview are a large download: only editors and previews get them.
const AdminBar = dynamic(() => import("@/components/layout/admin-bar"), {
  ssr: false,
});

const hasEditorCookie = () =>
  document.cookie
    .split("; ")
    .some((cookie) => cookie.startsWith(`${AppConst.EDITOR_COOKIE}=`));

// Only a browser that signed in to the admin (it has the marker cookie), on a screen wide enough for the bar.
const mayEdit = () =>
  hasEditorCookie() && window.matchMedia("(min-width: 48rem)").matches;

const noSubscription = () => () => {};

const isCurrentPage = (pathname: string, href: string | null) =>
  Boolean(href) &&
  (pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)));

/**
 * The header is rendered on the server. This adds what needs the browser:
 * the admin bar for editors, the current-page mark on the menu links, the mobile menu's buttons,
 * the theme button, the accessibility panel and the popup.
 */
export default function HeaderClient({
  popup,
  preview,
}: {
  popup?: PopupProps;
  preview: boolean;
}) {
  const pathname = usePathname();
  const showAdminBar =
    useSyncExternalStore(noSubscription, mayEdit, () => false) || preview;
  useThemeToggle();
  useAccessibility();

  useEffect(() => {
    for (const link of document.querySelectorAll("[data-nav] a")) {
      if (isCurrentPage(pathname, link.getAttribute("href"))) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }, [pathname]);

  useEffect(() => {
    const menu = document.getElementById("mobile-menu");
    if (!(menu instanceof HTMLDialogElement)) return;

    const onClick = ({ target }: MouseEvent) => {
      if (!(target instanceof Element)) return;
      if (target.closest("[data-menu-open]")) return menu.showModal();
      // A click on the dialog itself is a click on its backdrop.
      if (
        target === menu ||
        target.closest("[data-menu-close]") ||
        target.closest("#mobile-menu a")
      ) {
        menu.close();
      }
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      {showAdminBar && <AdminBar preview={preview} />}
      {popup && <Popup {...popup} />}
    </>
  );
}
