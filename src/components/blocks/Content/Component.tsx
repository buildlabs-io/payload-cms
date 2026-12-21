import { ArrowRight } from "lucide-react";

import CMSLink from "@/components/ui/cms-link";
import RichText from "@/components/ui/rich-text";
import appConfig from "@/lib/core/config";
import { cn } from "@/lib/core/utilities";
import type { ContentBlock as ContentBlockProps } from "@/payload-types";

type Column = NonNullable<ContentBlockProps["columns"]>[number];
type ColumnText = NonNullable<Column["richText"]>;

const columnClasses = {
  full: "col-span-4 lg:col-span-12",
  half: "col-span-4 md:col-span-2 lg:col-span-6",
  oneThird: "col-span-4 md:col-span-2 lg:col-span-4",
  twoThirds: "col-span-4 md:col-span-2 lg:col-span-8",
};

// A column that opens with an H3 is a card. H2 or plain text stays unboxed.
const opensWithH3 = ({ richText }: Column) =>
  richText?.root.children[0]?.tag === "h3";

const hasList = ({ richText }: Column) =>
  Boolean(richText?.root.children.some((node) => node.type === "list"));

const STEP_NUMBER = /^\d{1,2}[.)]\s+/;

const headingText = ({ richText }: Column) =>
  (richText?.root.children[0]?.children as { text?: string }[] | undefined)?.[0]
    ?.text ?? "";

const twoDigits = (value: number) => String(value).padStart(2, "0");

// "01. Title" -> "Title", because the card already shows the number.
const withoutStepNumber = (data: ColumnText): ColumnText => {
  const [heading, ...blocks] = data.root.children;
  const [first, ...inline] = (heading?.children ?? []) as { text?: string }[];
  if (!first?.text) return data;

  const text = first.text.replace(STEP_NUMBER, "");
  return {
    ...data,
    root: {
      ...data.root,
      children: [
        { ...heading, children: [{ ...first, text }, ...inline] },
        ...blocks,
      ],
    },
  };
};

// "01. …", "02. …" under a title is a process: one list next to the title, not separate cards.
const isProcess = ([intro, ...steps]: Column[]) =>
  intro.size === "full" &&
  steps.length > 1 &&
  steps.every(
    (step) =>
      opensWithH3(step) &&
      (step.size === "full" || STEP_NUMBER.test(headingText(step))),
  );

// Open rows instead of boxes, so the steps read as a sequence and the page gets a break from cards.
const Process = ({ columns: [intro, ...steps] }: { columns: Column[] }) => (
  <section className="split container my-section">
    {intro.richText && (
      <RichText
        className="section-intro split-aside"
        data={intro.richText}
        enableGutter={false}
      />
    )}
    <ol className="border-t border-border">
      {steps.map((step, index) => (
        <li
          key={step.id ?? index}
          className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-border py-7 lg:grid-cols-[5rem_1fr] lg:py-9"
        >
          <span
            aria-hidden
            className="text-3xl leading-none font-bold text-brand tabular-nums lg:text-5xl"
          >
            {step.size === "full" ? (
              <ArrowRight className="size-8 rtl:-scale-x-100 lg:size-10" />
            ) : (
              twoDigits(index + 1)
            )}
          </span>
          {step.richText && (
            <RichText
              className="card-text max-w-[40rem]"
              data={withoutStepNumber(step.richText)}
              enableGutter={false}
            />
          )}
        </li>
      ))}
    </ol>
  </section>
);

// Cards that each lead somewhere are the services: they get a navy band of their own.
const isServices = (columns: Column[]) => {
  const cards = columns.filter(({ size }) => size !== "full");
  return cards.length > 1 && cards.every(({ enableLink }) => enableLink);
};

export default function ContentBlock({ columns }: ContentBlockProps) {
  if (!columns?.length) return null;
  if (isProcess(columns)) return <Process columns={columns} />;

  const isSingle = columns.length === 1;
  const isBand = isServices(columns);
  const cards = columns.filter((col) => !isSingle && opensWithH3(col));
  const numbered = cards.filter((col) => col.size !== "full");
  // A list card next to a short text card: each keeps its own height instead of leaving an empty box.
  const isMixed = cards.some(hasList) && !cards.every(hasList);

  return (
    <div
      data-theme={isBand ? "dark" : undefined}
      className={cn("my-section", isBand && "band py-section")}
    >
      <div className="container grid grid-cols-4 gap-5 lg:grid-cols-12">
        {columns.map((col, index) => {
          const size = col.size ?? "oneThird";
          const isFull = size === "full";
          const isCard = cards.includes(col);
          const number = numbered.length > 1 ? numbered.indexOf(col) + 1 : 0;

          return (
            <div
              key={col.id ?? index}
              className={cn(
                columnClasses[size],
                isCard && "content-card",
                isCard && isMixed && "self-start",
                !isCard && !isSingle && (isFull ? "mb-5" : "lg:py-6 lg:pe-10"),
              )}
            >
              {isCard && number > 0 && (
                <small className="content-card-label" dir="ltr" aria-hidden>
                  {twoDigits(number)} / {appConfig.SITE_NAME}
                </small>
              )}

              {col.richText && (
                <RichText
                  className={cn(
                    isCard ? "card-text" : "section-intro",
                    !isCard && isFull && "is-wide",
                  )}
                  data={
                    isCard && number > 0
                      ? withoutStepNumber(col.richText)
                      : col.richText
                  }
                  enableGutter={false}
                />
              )}

              {col.enableLink && col.link && (
                <div className={cn("pt-7", isCard && "mt-auto")}>
                  <CMSLink {...col.link} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
