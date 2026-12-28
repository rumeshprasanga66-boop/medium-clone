import React, { useMemo } from "react";
import Head from "next/head";
import Header from "../../components/Header";
import PostCard from "../../components/PostCard";
import {
  Article,
  fetchArticles,
  tagSlug,
  uniqueTags,
} from "../../lib/posts";
import { useAllArticles } from "../../lib/store";
import { useI18n } from "../../lib/i18n";

interface Props {
  tag: string;
  articles: Article[];
}

export default function TagPage({ tag, articles }: Props) {
  const { t } = useI18n();
  const all = useAllArticles(articles);
  const filtered = useMemo(
    () => all.filter((article) => article.tags.some((item) => tagSlug(item) === tagSlug(tag))),
    [all, tag]
  );
  const label = tag.replace(/-/g, " ");

  return (
    <div className="min-h-screen bg-white pb-20 font-poppins dark:bg-[#191919]">
      <Head>
        <title>{label} | Mediam.lk</title>
      </Head>
      <Header />
      <div className="wrapper max-w-4xl px-4 pt-[98px] sm:px-6">
        <div className="rounded-xl bg-gray-900 px-6 py-10 text-white dark:bg-[#242424]">
          <p className="text-xs uppercase tracking-widest text-gray-300">
            {t("tag.topic")}
          </p>
          <h1 className="mt-2 text-3xl font-bold capitalize">{label}</h1>
          <p className="mt-2 text-sm text-gray-300">
            {filtered.length === 1
              ? t("tag.countOne", { count: filtered.length, label })
              : t("tag.countMany", { count: filtered.length, label })}
          </p>
        </div>

        <div className="mt-4">
          {filtered.map((article) => (
            <PostCard key={article._id} article={article} />
          ))}
          {filtered.length === 0 && (
            <div className="py-20 text-center">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {t("tag.emptyTitle")}
              </h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                {t("tag.emptyBody", { label })}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export async function getStaticPaths() {
  const articles = await fetchArticles();
  const paths = uniqueTags(articles).map((tag) => ({
    params: { tag: tagSlug(tag) },
  }));
  return { paths, fallback: "blocking" };
}

export async function getStaticProps({ params }: { params: { tag: string } }) {
  const articles = await fetchArticles();
  const filtered = articles.filter((article) =>
    article.tags.some((tag) => tagSlug(tag) === params.tag)
  );
  return {
    props: {
      tag: params.tag,
      articles: filtered,
    },
    revalidate: 60,
  };
}
