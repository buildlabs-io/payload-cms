import { draftMode } from "next/headers";

import BlockList from "@/components/blocks/block-list";
import AccessibilityPanel from "@/components/layout/accessibility-panel";
import HeaderClient from "@/components/layout/header-client";
import { MobileMenu, NavLinks } from "@/components/layout/navigation";
import { Logo } from "@/components/shared/elements-ssr";
import type { Media, SiteSetting } from "@/payload-types";

/** The whole header is rendered here, on the server; HeaderClient only adds what needs the browser. */
export default async function Header({ settings }: { settings: SiteSetting }) {
  const { isEnabled: preview } = await draftMode();
  const { general, header, popup } = settings;
  const navItems = header?.navItems ?? [];

  return (
    <div className="sticky top-0 z-50">
      <HeaderClient
        preview={preview}
        popup={
          popup?.content?.length
            ? {
                content: <BlockList blocks={popup.content} />,
                delaySeconds: popup.delaySeconds,
                repeatDays: popup.repeatDays,
              }
            : undefined
        }
      />
      <AccessibilityPanel />

      <header data-theme="dark" className="band border-t-0 border-b">
        <div className="container flex h-18 items-center justify-between gap-4">
          <div className="flex items-center gap-4 lg:flex-1">
            <MobileMenu navItems={navItems} />
            <Logo resource={general.logo as Media} />
          </div>

          <nav data-nav className="hidden items-center gap-8 font-bold lg:flex">
            <NavLinks className="rounded-md py-2.5" navItems={navItems} />
          </nav>

          <div className="flex shrink-0 items-center justify-end gap-3 lg:flex-1">
            <BlockList blocks={header?.blocks ?? []} />
          </div>
        </div>
      </header>
    </div>
  );
}
