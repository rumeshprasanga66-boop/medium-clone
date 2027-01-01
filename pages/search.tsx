import React, { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { FiSearch } from "react-icons/fi";
import Header from "../components/Header";
import SafeImage from "../components/SafeImage";
import PostCard from "../components/PostCard";
import FollowButton from "../components/FollowButton";
import {
  Article,
  articleSearchText,
  fetchArticles,
  tagSlug,
} from "../lib/posts";
import { useAllArticles } from "../lib/store";
import { useI18n } from "../lib/i18n";

interface Props {
  articles: Article[];
}

type Tab = "stories" | "people" | "tags";

export default function Search({ articles }: Props) {
  const router = useRouter();
  const { t } = useI18n();
  const all = useAllArticles(articles);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("stories");

  useEffect(() => {
    if (typeof router.query.q === "string") setQuery(router.query.q);
  }, [router.query.q]);

  const term = query.trim().toLowerCase();

  const storyResults = useMemo(() => {
    if (!term) return all;
    return all.filter((article) => articleSearchText(article).includes(term));
  }, [all, term]);

  const people = useMemo(() => {
    const map = new Map<
      string,
      { name: string; slug: string; imageUrl: string }
    >();
    all.forEach((article) => {
      if (article.source !== "sanity") return;
      if (!map.has(article.author.slug)) map.set(article.author.slug, article.author);
    });
    const list = Array.from(map.values());
    return term
      ? list.filter((person) => person.name.toLowerCase().includes(term))
      : list;
  }, [all, term]);

  const tags = useMemo(() => {
    const map = new Map<string, number>();
    all.forEach((article) =>
      article.tags.forEach((tag) => map.set(tag, (map.get(tag) || 0) + 1))
    );
    const list = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    return term
      ? list.filter(([tag]) => tag.toLowerCase().includes(term))
      : list;
  }, [all, term]);

  return (
    <div className="min-h-screen bg-white pb-20 font-poppins dark:bg-[#191919]">
      <Head>
        <title>{term ? `${query} - ${t("search.title")}` : t("search.title")} | Mediam.lk</title>
      </Head>
      <Header />
      <div className="wrapper max-w-4xl px-4 pt-[98px] sm:px-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {t("search.title")}
        </h1>

        <div className="relative mt-5">
          <FiSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("search.placeholder")}
            className="w-full rounded-full border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-[#242424] dark:text-gray-100"
          />
        </div>

        <div className="mt-6 flex gap-6 border-b border-gray-200 text-sm dark:border-gray-800">
          {(
            [
              ["stories", `${t("common.stories")} (${storyResults.length})`],
              ["people", `${t("search.people")} (${people.length})`],
              ["tags", `${t("search.topics")} (${tags.length})`],
            ] as [Tab, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value)}
              className={`-mb-px border-b py-3 ${
                tab === value
                  ? "border-gray-900 font-medium text-gray-900 dark:border-gray-100 dark:text-gray-100"
                  : "border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "stories" && (
          <div className="mt-4">
            {storyResults.map((article) => (
              <PostCard key={article._id} article={article} />
            ))}
            {storyResults.length === 0 && (
              <div className="py-20 text-center">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {t("search.noStories", { query })}
                </h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  {t("search.tryDifferent")}
                </p>
              </div>
            )}
          </div>
        )}

        {tab === "people" && (
          <div className="mt-6 space-y-4">
            {people.map((person) => (
              <div
                key={person.slug}
                className="flex items-center justify-between gap-4 border-b border-gray-200 py-4 dark:border-gray-800"
              >
                <Link href={`/author/${person.slug}`}>
                  <div className="flex cursor-pointer items-center gap-4">
                    <SafeImage
                      src={person.imageUrl}
                      fallback="/avatar.svg"
                      alt=""
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {person.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {t("search.authorOnMedium")}
                      </p>
                    </div>
                  </div>
                </Link>
                <FollowButton slug={person.slug} />
              </div>
            ))}
            {people.length === 0 && (
              <p className="py-16 text-center text-sm text-gray-500">
                {t("search.noPeople")}
              </p>
            )}
          </div>
        )}

        {tab === "tags" && (
          <div className="mt-6 flex flex-wrap gap-3">
            {tags.map(([tag, count]) => (
              <Link key={tag} href={`/tag/${tagSlug(tag)}`}>
                <span className="cursor-pointer rounded-full bg-gray-100 px-4 py-2 text-sm text-gray-800 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200">
                  {tag} <span className="text-xs text-gray-500">({count})</span>
                </span>
              </Link>
            ))}
            {tags.length === 0 && (
              <p className="w-full py-16 text-center text-sm text-gray-500">
                {t("search.noTopics")}
              </p>
            )}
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
