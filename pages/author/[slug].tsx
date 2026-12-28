import React from "react";
import Head from "next/head";
import BlockContent from "@sanity/block-content-to-react";
import Header from "../../components/Header";
import PostCard from "../../components/PostCard";
import FollowButton from "../../components/FollowButton";
import { Article, fetchArticles, fetchAuthors } from "../../lib/posts";
import { useI18n } from "../../lib/i18n";
import { useTranslatedPortableText } from "../../lib/translate";

interface Props {
  author: { name: string; slug: string; imageUrl: string; bio: any[] };
  articles: Article[];
}

export default function AuthorPage({ author, articles }: Props) {
  const { t, locale } = useI18n();
  const displayBio = useTranslatedPortableText(author.bio || [], locale);
  const minutes = articles.reduce(
    (total, article) => total + article.readingTime,
    0
  );

  return (
    <div className="min-h-screen bg-white pb-20 font-poppins dark:bg-[#191919]">
      <Head>
        <title>{author.name} | Mediam.lk</title>
      </Head>
      <Header />
      <div className="wrapper max-w-4xl px-4 pt-[98px] sm:px-6">
        <div className="flex flex-col gap-6 border-b border-gray-200 pb-8 sm:flex-row sm:items-center dark:border-gray-800">
          <img
            src={author.imageUrl}
            alt={author.name}
            className="h-24 w-24 rounded-full object-cover"
          />
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {author.name}
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {articles.length === 1
                ? t("author.countOne", {
                    count: articles.length,
                    minutes,
                  })
                : t("author.countMany", {
                    count: articles.length,
                    minutes,
                  })}
            </p>
            <div className="mt-3 max-w-2xl text-sm text-gray-700 dark:text-gray-300">
              {author.bio?.length ? (
                <BlockContent
                  blocks={displayBio}
                  dataset={process.env.NEXT_PUBLIC_SANITY_DATASET!}
                  projectId={process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!}
                  imageOptions={{}}
                  serializers={{}}
                />
              ) : (
                <p>{t("author.writer")}</p>
              )}
            </div>
          </div>
          <FollowButton slug={author.slug} />
        </div>

        <h2 className="mt-8 text-lg font-semibold text-gray-900 dark:text-gray-100">
          {t("author.storiesBy", { name: author.name })}
        </h2>
        <div className="mt-2">
          {articles.map((article) => (
            <PostCard key={article._id} article={article} />
          ))}
        </div>
      </div>
    </div>
  );
}

export async function getStaticPaths() {
  const authors = await fetchAuthors();
  return {
    paths: authors.map((author) => ({ params: { slug: author.slug } })),
    fallback: "blocking",
  };
}

export async function getStaticProps({ params }: { params: { slug: string } }) {
  const [authors, articles] = await Promise.all([
    fetchAuthors(),
    fetchArticles(),
  ]);
  const author = authors.find((item) => item.slug === params.slug);
  if (!author) return { notFound: true };

  return {
    props: {
      author,
      articles: articles.filter(
        (article) => article.author.slug === params.slug
      ),
    },
    revalidate: 60,
  };
}
