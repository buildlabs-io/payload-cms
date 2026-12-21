"use client";

import dynamic from "next/dynamic";

// Each of these is its own download, so a page only gets the ones it shows.

/** Forms and their fields (react-hook-form): only on pages with a form. */
export const LazyFormBlock = dynamic(
  () => import("@/components/blocks/Form/component-client"),
);

/** The drifting row of cards (Embla): only on pages with one. */
export const LazyAutoScrollRow = dynamic(
  () => import("@/components/blocks/ArchiveBlock/auto-scroll-row"),
);
