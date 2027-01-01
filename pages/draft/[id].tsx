import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { FaHandPaper } from "react-icons/fa";
import { BiBookmark } from "react-icons/bi";
import { BsBookmarkFill } from "react-icons/bs";
import Header from "../../components/Header";
import ShareMenu from "../../components/ShareMenu";
import ReadingProgress from "../../components/ReadingProgress";
import SafeImage from "../../components/SafeImage";
import { formatDate, readingTime, tagSlug } from "../../lib/posts";
import {
  useArticleFont,
  useBookmarks,
  useClaps,
  useDrafts,
} from "../../lib/store";
import { useI18n } from "../../lib/i18n";
import { useTranslatedMarkdown } from "../../lib/translate";

function renderBody(body: string) {
  const lines = body.split("\n");
  const elements: React.ReactNode[] = [];
  let list: string[] = [];
  let code: string[] | null = null;

  const flushList = (key: string) => {
    if (!list.length) return;
    elements.push(
      <ul key={key} className="my-4 list-disc space-y-2 pl-6">
        {list.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    );
    list = [];
  };

  lines.forEach((line, index) => {
    if (line.trim().startsWith("```")) {
      if (code === null) {
        code = [];
      } else {
        elements.push(
          <pre
            key={`code-${index}`}
            className="my-6 overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100"
          >
            <code>{code.join("\n")}</code>
          </pre>
        );
        code = null;
      }
      return;
    }
    if (code !== null) {
      code.push(line);
      return;
    }
    if (!line.trim()) {
      flushList(`list-${index}`);
      return;
    }
    if (line.startsWith("### ")) {
      flushList(`list-${index}`);
      elements.push(
        <h3 key={index} className="mt-6 text-lg font-bold">
          {line.slice(4)}
        </h3>
      );
      return;
    }
    if (line.startsWith("## ")) {
      flushList(`list-${index}`);
      elements.push(
        <h2 key={index} className="mt-8 text-2xl font-bold">
          {line.slice(3)}
        </h2>
      );
      return;
    }
    if (line.startsWith("# ")) {
      flushList(`list-${index}`);
      elements.push(
        <h1 key={index} className="mt-8 text-3xl font-bold">
          {line.slice(2)}
        </h1>
      );
      return;
    }
    if (line.startsWith("> ")) {
      flushList(`list-${index}`);
      elements.push(
        <blockquote
          key={index}
          className="my-6 border-l-4 border-gray-900 pl-4 italic text-gray-600 dark:border-gray-100 dark:text-gray-400"
        >
          {line.slice(2)}
        </blockquote>
      );
      return;
    }
    if (line.startsWith("- ")) {
      list.push(line.slice(2));
      return;
    }
    const image = line.trim().match(/^!\[(.*?)\]\((.*?)\)$/);
    if (image) {
      flushList(`list-${index}`);
      elements.push(
        <figure key={index} className="my-6">
          <SafeImage
            src={image[2]}
            alt={image[1]}
            className="w-full rounded-lg object-cover"
          />
          {image[1] && (
            <figcaption className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">
              {image[1]}
            </figcaption>
          )}
        </figure>
      );
      return;
    }
    flushList(`list-${index}`);
    elements.push(
      <p key={index} className="my-4 leading-relaxed">
        {line}
      </p>
    );
  });
  flushList("list-end");
  return elements;
}

export default function DraftPage() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const { drafts, deleteDraft, setPublished } = useDrafts();
  const { has, toggle } = useBookmarks();
  const { size, increase, decrease } = useArticleFont();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const id = typeof router.query.id === "string" ? router.query.id : "";
  const draft = drafts.find((item) => item.id === id);
  const { claps, clap } = useClaps(`local-${id}`);
  const { body: displayBody, translating } = useTranslatedMarkdown(
    draft?.body || "",
    locale
  );


  if (!mounted) {
    return (
      <div className="min-h-screen bg-white font-poppins dark:bg-[#191919]">
        <Header />
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="min-h-screen bg-white pb-20 font-poppins dark:bg-[#191919]">
        <Header />
        <div className="wrapper max-w-3xl px-4 pt-[98px] text-center sm:px-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {t("draft.notFoundTitle")}
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {t("draft.notFoundBody")}
          </p>
          <Link href="/write">
            <span className="mt-6 inline-block cursor-pointer rounded-full bg-green-600 px-5 py-2 text-sm text-white">
              {t("draft.goEditor")}
            </span>
          </Link>
        </div>
      </div>
    );
  }

  const saved = has(`local-${draft.id}`);

  return (
    <div className="min-h-screen bg-white pb-20 font-poppins dark:bg-[#191919]">
      <Head>
        <title>{draft.title} | Mediam.lk</title>
      </Head>
      <ReadingProgress />
      <Header />
      <div className="wrapper max-w-3xl px-4 pt-[98px] sm:px-6">
        <div className="flex items-center justify-between gap-4 text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                draft.published
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
              }`}
            >
              {draft.published ? t("common.published") : t("common.draft")}
            </span>
            <span>{t("draft.savedOnDevice")}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPublished(draft.id, !draft.published)}
              className="hover:underline"
            >
              {draft.published ? t("common.unpublish") : t("common.publish")}
            </button>
            <Link href={`/write?id=${draft.id}`}>
              <span className="cursor-pointer hover:underline">{t("common.edit")}</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                deleteDraft(draft.id);
                router.push("/write");
              }}
              className="text-red-600 hover:underline"
            >
              {t("common.delete")}
            </button>
          </div>
        </div>

        <h1 className="mt-6 text-3xl font-bold leading-tight text-gray-900 sm:text-4xl dark:text-gray-100">
          {draft.title}
        </h1>
        {draft.description && (
          <p className="mt-3 text-lg text-gray-600 dark:text-gray-400">
            {draft.description}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
          <span className="font-medium text-gray-800 dark:text-gray-200">
            {draft.authorName}
          </span>
          <span>·</span>
          <span>{formatDate(draft.createdAt, locale)}</span>
          <span>·</span>
          <span>{t("common.minRead", { count: readingTime(displayBody) })}</span>
          {draft.tags.map((tag) => (
            <Link key={tag} href={`/tag/${tagSlug(tag)}`}>
              <span className="cursor-pointer rounded-full bg-gray-100 px-2.5 py-1 text-[11px] text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                {tag}
              </span>
            </Link>
          ))}
        </div>

        {draft.imageUrl && (
          <SafeImage
            src={draft.imageUrl}
            className="mt-8 max-h-[480px] w-full rounded-lg object-cover"
          />
        )}

        <div className="mt-6 flex items-center justify-between border-y border-gray-200 py-3 text-gray-500 dark:border-gray-800 dark:text-gray-400">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={clap}
              className="flex items-center gap-1 hover:text-gray-900 dark:hover:text-white"
            >
              <FaHandPaper className="h-4 w-4" /> {claps}
            </button>
            <button
              type="button"
              onClick={() => toggle(`local-${draft.id}`)}
              className="hover:text-gray-900 dark:hover:text-white"
              aria-label={t("draft.saveAria")}
            >
              {saved ? (
                <BsBookmarkFill className="h-5 w-5 text-green-600" />
              ) : (
                <BiBookmark className="h-5 w-5" />
              )}
            </button>
            <ShareMenu title={draft.title} />
          </div>
          <div className="flex items-center gap-2 text-xs">
            <button type="button" onClick={decrease} className="px-1 hover:underline">
              A-
            </button>
            <button type="button" onClick={increase} className="px-1 hover:underline">
              A+
            </button>
          </div>
        </div>

        <article
          className="mt-8 text-gray-800 dark:text-gray-200"
          style={{ fontSize: `${size}px` }}
        >
          {translating && (
            <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
              {t("post.translating")}
            </p>
          )}
          {renderBody(displayBody)}
        </article>
      </div>
    </div>
  );
}
