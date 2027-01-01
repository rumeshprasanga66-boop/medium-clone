import React, { useMemo } from "react";
import Head from "next/head";
import Link from "next/link";
import Header from "../components/Header";
import SafeImage from "../components/SafeImage";
import PostCard from "../components/PostCard";
import FollowButton from "../components/FollowButton";
import { Article, fetchArticles } from "../lib/posts";
import { useAllArticles, useFollows } from "../lib/store";
import { useI18n } from "../lib/i18n";

interface Props {
  articles: Article[];
}

export default function Following({ articles }: Props) {
  const { t } = useI18n();
  const all = useAllArticles(articles);
  const { follows } = useFollows();

  const feed = useMemo(
    () => all.filter((article) => follows.includes(article.author.slug)),
    [all, follows]
  );

  const authors = useMemo(() => {
    const map = new Map<string, { name: string; slug: string; imageUrl: string }>();
    articles.forEach((article) => {
      if (!map.has(article.author.slug)) map.set(article.author.slug, article.author);
    });
    return Array.from(map.values());
  }, [articles]);

  return (
    <div className="min-h-screen bg-white pb-20 font-poppins dark:bg-[#191919]">
      <Head>
        <title>{t("nav.following")} | Mediam.lk</title>
      </Head>
      <Header />
      <div className="wrapper max-w-4xl px-4 pt-[98px] sm:px-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {t("nav.following")}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {feed.length === 1
            ? t("following.countOne", { count: feed.length })
            : t("following.countMany", { count: feed.length })}
        </p>

        <div className="mt-6">
          {feed.map((article) => (
            <PostCard key={article._id} article={article} />
          ))}
        </div>

        {feed.length === 0 && (
          <div className="mt-10 rounded-lg border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {t("following.emptyTitle")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-600 dark:text-gray-400">
              {t("following.emptyBody")}
            </p>
          </div>
        )}

        <h2 className="mt-12 text-lg font-semibold text-gray-900 dark:text-gray-100">
          {t("following.authorsTitle")}
        </h2>
        <div className="mt-2">
          {authors.map((author) => (
            <div
              key={author.slug}
              className="flex items-center justify-between gap-4 border-b border-gray-200 py-5 dark:border-gray-800"
            >
              <Link href={`/author/${author.slug}`}>
                <div className="flex cursor-pointer items-center gap-4">
                  <SafeImage
                    src={author.imageUrl}
                    fallback="/avatar.svg"
                    alt=""
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {author.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {t("following.viewProfile")}
                    </p>
                  </div>
                </div>
              </Link>
              <FollowButton slug={author.slug} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export async function getStaticProps() {
  const articles = await fetchArticles();
  return { props: { articles }, revalidate: 60 };
}
