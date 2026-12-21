import { LazyFormBlock } from "@/components/shared/lazy";
import RichText from "@/components/ui/rich-text";
import DAL from "@/lib/core/dal";
import { countryOptions } from "./elements/country-options";
import { stateOptions } from "./elements/state-options";

import type { ClientFormField } from "./elements/types";
import type {
  FormBlock as FormBlockProps,
  Media,
  RichTextBlock,
} from "@/payload-types";

type RichTextData = RichTextBlock["content"];

type MediaBlockNode = {
  type: "block";
  fields: {
    blockType: "mediaBlock";
    media: number | Media;
  };
};

const isMediaBlockNode = (node: unknown): node is MediaBlockNode => {
  if (!node || typeof node !== "object") return false;

  const current = node as Partial<MediaBlockNode>;

  return (
    current.type === "block" &&
    current.fields?.blockType === "mediaBlock" &&
    typeof current.fields.media === "number"
  );
};

const hydrateRichTextMedia = async (
  richText?: RichTextData | null,
): Promise<RichTextData | null | undefined> => {
  if (!richText) return richText;

  const cloned = structuredClone(richText);
  const children = cloned.root.children as unknown[];

  const mediaIds = children
    .filter(isMediaBlockNode)
    .map((node) => node.fields.media)
    .filter((media): media is number => typeof media === "number");

  if (!mediaIds.length) return cloned;

  const media = await DAL.queryMediaByIds(mediaIds);
  const mediaById = new Map(media.map((item) => [item.id, item]));

  children.forEach((node) => {
    if (isMediaBlockNode(node) && typeof node.fields.media === "number") {
      node.fields.media = mediaById.get(node.fields.media) ?? node.fields.media;
    }
  });

  return cloned;
};

export default async function FormBlock({
  enableIntro,
  form,
  introContent,
}: FormBlockProps) {
  if (typeof form !== "object") return null;

  const [intro, confirmation] = await Promise.all([
    enableIntro ? hydrateRichTextMedia(introContent) : undefined,
    hydrateRichTextMedia(form.confirmationMessage),
  ]);

  // Rich text and the long country list stay on the server; the browser gets finished markup and plain options.
  const fields = (form.fields ?? []).map((field): ClientFormField => {
    switch (field.blockType) {
      case "message":
        return {
          ...field,
          message: undefined,
          content: field.message && (
            <RichText data={field.message} enableGutter={false} />
          ),
        };
      case "country":
        return { ...field, options: countryOptions };
      case "state":
        return { ...field, options: stateOptions };
      default:
        return field;
    }
  });

  return (
    <section className="container my-section">
      <div className={intro ? "split" : "mx-auto max-w-xl"}>
        {intro && (
          <RichText
            className="section-intro split-aside"
            data={intro}
            enableGutter={false}
          />
        )}
        <LazyFormBlock
          form={{
            id: form.id,
            title: form.title,
            fields,
            submitButtonLabel: form.submitButtonLabel,
            confirmationType: form.confirmationType,
            redirectUrl: form.redirect?.url,
          }}
          confirmation={
            confirmation && (
              <RichText data={confirmation} enableGutter={false} />
            )
          }
        />
      </div>
    </section>
  );
}
