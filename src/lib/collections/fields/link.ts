import { deepMerge } from "@/lib/core/utilities";
import type { GroupField } from "payload";

type LinkOptions = {
  /** False for links that are always plain text, such as menus. */
  appearances?: boolean;
  overrides?: Partial<GroupField>;
};

export const link = ({
  appearances = true,
  overrides = {},
}: LinkOptions = {}) => {
  const linkResult: GroupField = {
    name: "link",
    type: "group",
    admin: {
      hideGutter: true,
    },
    fields: [
      {
        type: "row",
        fields: [
          {
            name: "type",
            type: "radio",
            admin: {
              layout: "horizontal",
              width: "50%",
            },
            defaultValue: "reference",
            options: [
              {
                label: "Internal link",
                value: "reference",
              },
              {
                label: "Custom URL",
                value: "custom",
              },
            ],
          },
          {
            name: "newTab",
            type: "checkbox",
            admin: {
              style: {
                alignSelf: "flex-end",
              },
              width: "50%",
            },
            label: "Open in new tab",
          },
        ],
      },
      {
        type: "row",
        fields: [
          {
            name: "reference",
            type: "relationship",
            admin: {
              condition: (_, siblingData) => siblingData?.type === "reference",
            },
            label: "Document to link to",
            relationTo: ["pages", "blog"],
            required: true,
          },
          {
            name: "url",
            type: "text",
            admin: {
              condition: (_, siblingData) => siblingData?.type === "custom",
            },
            label: "Custom URL",
            required: true,
          },
          {
            name: "label",
            type: "text",
            admin: {
              width: "50%",
            },
            label: "Label",
            required: true,
          },
        ],
      },
    ],
  };

  if (appearances) {
    linkResult.fields.push({
      name: "appearance",
      type: "select",
      admin: {
        description: "Choose how the link should be rendered.",
      },
      defaultValue: "default",
      options: [
        { label: "Default", value: "default" },
        { label: "Outline", value: "outline" },
      ],
    });
  }

  return deepMerge(linkResult, overrides);
};
