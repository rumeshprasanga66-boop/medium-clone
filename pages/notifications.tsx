import React, { useMemo } from "react";
import Head from "next/head";
import Link from "next/link";
import Header from "../components/Header";
import { Article, articleHref, fetchArticles, formatDate } from "../lib/posts";
import { useAllArticles, useFollows, useStoredState } from "../lib/store";
import { useI18n } from "../lib/i18n";

interface Props {
  articles: Article[];
}

export default function Notifications({ articles }: Props) {
  const { t, locale } = useI18n();
  const all = useAllArticles(articles);
  const { follows } = useFollows();
  const [claps] = useStoredState<Record<string, number>>("medium.claps", {});

  const items = useMemo(() => {
    const notifications: {
      id: string;
      title: string;
      body: string;
      href: string;
      date: string;
    }[] = [];

    all
      .filter(
        (article) =>
          article.source === "sanity" && follows.includes(article.author.slug)
      )
      .slice(0, 8)
      .forEach((article) => {
        notifications.push({
          id: `author-${article._id}`,
          title: t("notifications.published", { name: article.author.name }),
          body: article.title,
          href: articleHref(article),
          date: article.createdAt,
        });
      });

    all
      .filter((article) => article.source === "local" && claps[article._id] > 0)
      .forEach((article) => {
        notifications.push({
          id: `claps-${article._id}`,
          title: t("notifications.claps", { count: claps[article._id] }),
          body: article.title,
          href: articleHref(article),
          date: article.createdAt,
        });
      });

    return notifications;
  }, [all, follows, claps, t]);

  return (
    <div className="min-h-screen bg-white pb-20 font-poppins dark:bg-[#191919]">
      <Head>
        <title>{t("nav.notifications")} | Mediam.lk</title>
      </Head>
      <Header />
      <div className="wrapper max-w-3xl px-4 pt-[98px] sm:px-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {t("nav.notifications")}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {t("notifications.subtitle")}
        </p>

        {items.length === 0 ? (
          <div className="mt-8 rounded-lg border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {t("notifications.empty")}
            </p>
            <Link href="/following">
              <span className="mt-4 inline-block text-sm text-green-600 hover:text-green-700">
                {t("notifications.findWriters")}
              </span>
            </Link>
          </div>
        ) : (
          <ul className="mt-8 divide-y divide-gray-200 dark:divide-gray-800">
            {items.map((item) => (
              <li key={item.id}>
                <Link href={item.href}>
                  <span className="block cursor-pointer py-4 hover:bg-gray-50 dark:hover:bg-[#232323]">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {item.title}
                    </p>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      {item.body}
                    </p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(item.date, locale)}
                    </p>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export async function getStaticProps() {
  const articles = await fetchArticles();
  return { props: { articles }, revalidate: 60 };
}
