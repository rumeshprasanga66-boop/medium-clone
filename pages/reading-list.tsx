import React, { useMemo } from "react";
import Head from "next/head";
import Link from "next/link";
import Header from "../components/Header";
import PostCard from "../components/PostCard";
import { Article, fetchArticles } from "../lib/posts";
import { useAllArticles, useBookmarks } from "../lib/store";
import { useI18n } from "../lib/i18n";

interface Props {
  articles: Article[];
}

export default function ReadingList({ articles }: Props) {
  const { t } = useI18n();
  const all = useAllArticles(articles);
  const { ids } = useBookmarks();
  const saved = useMemo(
    () => all.filter((article) => ids.includes(article._id)),
    [all, ids]
  );

  return (
    <div className="min-h-screen bg-white pb-20 font-poppins dark:bg-[#191919]">
      <Head>
        <title>{t("nav.readingList")} | Mediam.lk</title>
      </Head>
      <Header />
      <div className="wrapper max-w-4xl px-4 pt-[98px] sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {t("nav.readingList")}
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {saved.length === 1
                ? t("reading.countOne", { count: saved.length })
                : t("reading.countMany", { count: saved.length })}
            </p>
          </div>
          <Link href="/">
            <span className="cursor-pointer text-sm text-green-700 hover:underline">
              {t("reading.findMore")}
            </span>
          </Link>
        </div>

        <div className="mt-6">
          {saved.map((article) => (
            <PostCard key={article._id} article={article} />
          ))}
        </div>

        {saved.length === 0 && (
          <div className="py-24 text-center">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {t("reading.emptyTitle")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-600 dark:text-gray-400">
              {t("reading.emptyBody")}
            </p>
            <Link href="/">
              <span className="mt-6 inline-block cursor-pointer rounded-full bg-green-600 px-5 py-2 text-sm text-white hover:bg-green-700">
                {t("reading.browse")}
              </span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export async function getStaticProps() {
  const articles = await fetchArticles();
  return { props: { articles }, revalidate: 60 };
}
