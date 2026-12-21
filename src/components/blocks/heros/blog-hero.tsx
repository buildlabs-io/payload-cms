import { CalendarDays, Clock, UserRound } from "lucide-react";
import { getTranslations } from "next-intl/server";

import SplitHero from "@/components/blocks/heros/split-hero";
import { formatDate } from "@/lib/core/utilities";
import type { Blog, Media } from "@/payload-types";

export default async function BlogHero({ article }: { article: Blog }) {
  const t = await getTranslations("blog");
  const facts = [
    { id: "author", icon: UserRound, text: article.author },
    {
      id: "publishedAt",
      icon: CalendarDays,
      text: (
        <time dateTime={article.publishedAt!}>
          {formatDate.dayMonthYear(article.publishedAt!)}
        </time>
      ),
    },
    {
      id: "readTime",
      icon: Clock,
      text: t("minutes", { count: article.readTime }),
    },
  ];

  return (
    <SplitHero image={article.heroImage as Media | null}>
      <h1 className="page-title">{article.title}</h1>

      <dl className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-muted-foreground">
        {facts.map(({ icon: Icon, id, text }) => (
          <div key={id} className="flex items-center gap-2">
            <dt>
              <Icon className="size-4 text-brand" aria-hidden />
              <span className="sr-only">{t(id)}</span>
            </dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </SplitHero>
  );
}
