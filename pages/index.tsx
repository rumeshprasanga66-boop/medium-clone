import React, { useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import Header from "../components/Header";
import Hero from "../components/Hero";
import PostCard from "../components/PostCard";
import { Article, fetchArticles, tagSlug, uniqueTags } from "../lib/posts";
import { useAllArticles, useFollows } from "../lib/store";
import { useI18n } from "../lib/i18n";

interface Props {
  articles: Article[];
}

type Tab = "foryou" | "following" | "trending";

export default function Home({ articles }: Props) {
  const [tab, setTab] = useState<Tab>("foryou");
  const { t } = useI18n();
  const { follows } = useFollows();
  const all = useAllArticles(articles);

  const topics = useMemo(() => uniqueTags(all).slice(0, 10), [all]);

  const feed = useMemo(() => {
    if (tab === "following") {
      return all.filter((article) => follows.includes(article.author.slug));
    }
    if (tab === "trending") {
      return [...all].sort((a, b) => {
        const score = (article: Article) =>
          article.readingTime * 3 +
          article.tags.length * 2 +
          new Date(article.createdAt).getTime() / 1e12;
        return score(b) - score(a);
      });
    }
    return all;
  }, [all, follows, tab]);

  return (
    <div className="min-h-screen bg-white pb-16 font-poppins sm:pb-0 dark:bg-[#191919]">
      <Head>
        <title>Mediam.lk Blog</title>
        <meta name="description" content={t("home.metaDescription")} />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Header />

      <div className="pt-[74px]">
        {tab === "foryou" && <Hero />}

        <div className="wrapper max-w-4xl px-4 sm:px-6">
          <div className="mt-6 flex items-center gap-6 border-b border-gray-200 text-sm dark:border-gray-800">
            {(
              [
                ["foryou", t("home.forYou")],
                ["following", t("home.following")],
                ["trending", t("home.trending")],
              ] as [Tab, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTab(value)}
                className={`-mb-px border-b py-3 transition-colors ${
                  tab === value
                    ? "border-gray-900 font-medium text-gray-900 dark:border-gray-100 dark:text-gray-100"
                    : "border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {topics.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {topics.map((topic) => (
                <Link key={topic} href={`/tag/${tagSlug(topic)}`}>
                  <span className="cursor-pointer rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">
                    {topic}
                  </span>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-6">
            {feed.map((article) => (
              <PostCard key={article._id} article={article} />
            ))}
          </div>

          {feed.length === 0 && tab === "following" && (
            <div className="py-20 text-center">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                {t("home.notFollowingTitle")}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-gray-600 dark:text-gray-400">
                {t("home.notFollowingBody")}
              </p>
              <Link href="/following">
                <span className="mt-6 inline-block cursor-pointer rounded-full bg-green-600 px-5 py-2 text-sm text-white hover:bg-green-700">
                  {t("home.discoverAuthors")}
                </span>
              </Link>
            </div>
          )}

          {feed.length === 0 && tab !== "following" && (
            <div className="py-20 text-center">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                {t("home.emptyTitle")}
              </h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                {t("home.emptyBody")}
              </p>
              <Link href="/write">
                <span className="mt-6 inline-block cursor-pointer rounded-full bg-green-600 px-5 py-2 text-sm text-white hover:bg-green-700">
                  {t("hero.startWriting")}
                </span>
              </Link>
            </div>
          )}

          <div className="py-14 text-center text-xs text-gray-500 dark:text-gray-500">
            <Link href="/write">
              <span className="cursor-pointer hover:underline">
                {t("home.writeStory")}
              </span>
            </Link>
            <span className="mx-2">·</span>
            <Link href="/search">
              <span className="cursor-pointer hover:underline">{t("home.search")}</span>
            </Link>
            <span className="mx-2">·</span>
            <Link href="/reading-list">
              <span className="cursor-pointer hover:underline">
                {t("home.readingList")}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export async function getStaticProps() {
  const articles = await fetchArticles();
  return {
    props: { articles },
    revalidate: 60,
  };
}
