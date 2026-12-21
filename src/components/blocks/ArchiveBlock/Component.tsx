import { getTranslations } from "next-intl/server";

import { LazyAutoScrollRow } from "@/components/shared/lazy";
import Card from "@/components/ui/card";
import RichText from "@/components/ui/rich-text";
import type { CardDocData, ResolvedArchiveBlock } from "@/lib/core/types/types";

const cardKey = (item: CardDocData) => `${item.relationTo}-${item.value.slug}`;

// Rows hold three cards. The first cards are half-width when the last row would stay short.
const countWideCards = (total: number) => {
  if (total % 3 === 2) return 2;
  return total % 3 === 1 && total > 1 ? 4 : 0;
};

const ArchiveCards = ({
  displayMode,
  isListPage,
  items,
}: Pick<ResolvedArchiveBlock, "displayMode" | "items"> & {
  isListPage?: boolean;
}) => {
  if (displayMode === "autoScroll") {
    return (
      <div className="container min-w-0">
        <LazyAutoScrollRow className="cursor-grab rounded-2xl active:cursor-grabbing">
          {items.map((item) => (
            <Card key={cardKey(item)} doc={item} />
          ))}
        </LazyAutoScrollRow>
      </div>
    );
  }

  const wideCards = countWideCards(items.length);

  return (
    <ul className="container grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
      {items.map((item, index) => {
        const isWide = index < wideCards;

        return (
          <li
            key={cardKey(item)}
            className={isWide ? "lg:col-span-3" : "lg:col-span-2"}
          >
            <Card
              doc={item}
              priority={isListPage && index === 0}
              imageSizes={
                isWide
                  ? "(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 33rem"
                  : undefined
              }
            />
          </li>
        );
      })}
    </ul>
  );
};

export default async function ArchiveBlock({
  displayMode,
  id,
  introContent,
  items,
}: ResolvedArchiveBlock) {
  // A list page (its intro holds the H1) says it is empty; a section with nothing to show is left out.
  const isListPage = introContent?.root.children.some(
    (node) => node.tag === "h1",
  );

  if (!items.length && !isListPage) return null;

  const t = await getTranslations("general");

  return (
    <section className="my-section min-w-0" id={id ? `block-${id}` : undefined}>
      {introContent && (
        <div className="container mb-10">
          <RichText
            className="section-intro is-wide"
            data={introContent}
            enableGutter={false}
          />
        </div>
      )}

      {items.length > 0 ? (
        <ArchiveCards
          items={items}
          displayMode={displayMode}
          isListPage={isListPage}
        />
      ) : (
        <p className="container text-muted-foreground">{t("emptyList")}</p>
      )}
    </section>
  );
}
