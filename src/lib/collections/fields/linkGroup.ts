import { deepMerge } from "@/lib/core/utilities";
import { link } from "./link";

import type { ArrayField } from "payload";

export const linkGroup = (overrides: Partial<ArrayField> = {}) => {
  const links: ArrayField = {
    name: "links",
    type: "array",
    fields: [link()],
    admin: {
      initCollapsed: true,
    },
  };

  return deepMerge(links, overrides);
};
