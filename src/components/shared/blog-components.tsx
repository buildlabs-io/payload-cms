import { ChevronDown } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { LazyFormBlock } from "@/components/shared/lazy";
import Card from "@/components/ui/card";
import CMSLink from "@/components/ui/cms-link";
import { CollectionName } from "@/lib/core/types/types";
import { formatDate, getHeadingId } from "@/lib/core/utilities";
import type { Blog, BlogComment } from "@/payload-types";

export const BlogComments = async ({
  comments,
  blogId,
}: {
  comments: BlogComment[];
  blogId: number;
}) => {
  const t = await getTranslations("blog");

  return (
    <section className="max-w-[46rem]">
      <h2 className="section-title text-2xl">
        {t("comments")}{" "}
        <span className="tabular-nums">({comments.length})</span>
      </h2>

      {!comments.length ? (
        <p className="rounded-2xl border border-dashed border-border p-5 text-muted-foreground">
          {t("no_comments_yet")}
        </p>
      ) : (
        <ul className="space-y-4">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="font-bold" dir="auto">
                  {comment.authorName}
                </span>
                <time
                  dateTime={comment.createdAt}
                  className="text-sm text-muted-foreground"
                >
                  {formatDate.relativeTime(comment.createdAt)}
                </time>
              </div>

              <p
                dir="auto"
                className="mt-2 leading-relaxed text-pretty break-words whitespace-pre-line text-muted-foreground"
              >
                {comment.body}
              </p>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-12">
        <LazyFormBlock
          form={{
            id: "blog_comment",
            title: "blog_comment",
            fields: [
              {
                name: "authorName",
                blockType: "text",
                label: t("name"),
                required: true,
              },
              { name: "authorEmail", blockType: "email", label: t("email") },
              {
                name: "body",
                blockType: "textarea",
                label: t("comment"),
                required: true,
              },
            ],
            submitButtonLabel: t("send_comment"),
            confirmationType: "message",
          }}
          intro={
            <div className="mb-6">
              <h3 className="text-xl font-bold">{t("add_comment")}</h3>
              <p className="mt-2 text-muted-foreground">
                {t("add_comment_description")}
              </p>
            </div>
          }
          confirmation={
            <p className="text-xl font-bold">
              {t("comment_submitted_successfully")}
            </p>
          }
          refreshOnSubmit
          submitUrl="blog-comments"
          submitData={{ blog: blogId }}
        />
      </div>
    </section>
  );
};

export const ContactCta = async () => {
  const t = await getTranslations("blog");

  return (
    <section className="cta-panel">
      <div>
        <h2 className="section-title mb-2">{t("contactTitle")}</h2>
        <p className="max-w-[52ch] text-muted-foreground">{t("contactText")}</p>
      </div>
      <CMSLink
        appearance="default"
        className="self-start md:self-auto"
        label={t("contactButton")}
        size="lg"
        url="/contact"
      />
    </section>
  );
};

/** Links to the H2 headings: a closed list on mobile, a fixed side list on desktop. */
export const TableOfContents = async ({
  className,
  headings,
}: {
  className?: string;
  headings: string[];
}) => {
  const t = await getTranslations("blog");
  const links = (
    <ol className="text-sm leading-snug">
      {headings.map((heading) => (
        <li key={heading}>
          {/* 44px rows on touch screens, a compact list beside the article on desktop. */}
          <a
            className="block rounded-md py-3 text-muted-foreground transition-colors hover:text-brand lg:py-1.5"
            href={`#${getHeadingId(heading)}`}
          >
            {heading}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <nav aria-label={t("contents")} className={className}>
      <details className="faq-item group rounded-2xl border border-border bg-card lg:hidden">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between rounded-2xl px-5 font-bold transition-colors hover:text-brand [&::-webkit-details-marker]:hidden">
          {t("contents")}
          <ChevronDown className="size-5 text-brand group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-(--ease-out-strong)" />
        </summary>
        <div className="px-5 pb-3">{links}</div>
      </details>

      <div className="sticky top-28 hidden max-h-[calc(100dvh-9rem)] overflow-y-auto border-s border-border ps-6 lg:block">
        <p className="mb-3 font-bold">{t("contents")}</p>
        {links}
      </div>
    </nav>
  );
};

export const RelatedArticles = async ({ articles }: { articles: Blog[] }) => {
  const t = await getTranslations("blog");

  if (!articles.length) return null;

  return (
    <section>
      <h2 className="section-title mb-8">{t("relatedArticles")}</h2>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <Card
            key={article.id}
            doc={{ relationTo: CollectionName.blog, value: article }}
          />
        ))}
      </div>
    </section>
  );
};
