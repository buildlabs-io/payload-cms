import { adminOnlyAccess } from "@/lib/collections/fields/base-fields";
import { AppConst } from "@/lib/core/types/types";
import type { CollectionConfig, PayloadRequest } from "payload";

const THIRTY_DAYS = 60 * 60 * 24 * 30;

// Payload's token cookie is HttpOnly, so the site can't see it. This readable marker
// says someone signed in to the admin on this browser; maxAge 0 clears it.
const setEditorCookie = (req: PayloadRequest, maxAge: number) => {
  req.responseHeaders ??= new Headers();
  req.responseHeaders.append(
    "Set-Cookie",
    `${AppConst.EDITOR_COOKIE}=1; Path=/; Max-Age=${maxAge}; SameSite=Lax`,
  );
};

export const Users: CollectionConfig = {
  slug: "users",
  access: adminOnlyAccess,
  admin: {
    defaultColumns: ["name", "email"],
    useAsTitle: "name",
  },
  auth: true,
  hooks: {
    afterLogin: [({ req }) => setEditorCookie(req, THIRTY_DAYS)],
    afterLogout: [({ req }) => setEditorCookie(req, 0)],
  },
  fields: [
    {
      name: "name",
      type: "text",
    },
  ],
  timestamps: true,
};
