import Link from "next/link";
import { useRouter } from "next/router";
import { FaHandPaper } from "react-icons/fa";
import { FiExternalLink } from "react-icons/fi";
import { BiBookmark } from "react-icons/bi";
import { BsBookmarkFill } from "react-icons/bs";
import {
  Article,
  articleHref,
  formatDate,
  isExternalArticle,
  tagSlug,
} from "../lib/posts";
import { useBookmarks, useClaps } from "../lib/store";
import { useI18n } from "../lib/i18n";
import { useTranslatedText } from "../lib/translate";
import SafeImage from "./SafeImage";

interface Props {
  article: Article;
  showImage?: boolean;
}

export default function PostCard({ article, showImage = true }: Props) {
  const router = useRouter();
  const { t, locale } = useI18n();
  const description = useTranslatedText(article.description, locale);
  const { has, toggle } = useBookmarks();
  const { claps, clap } = useClaps(article._id);
  const saved = has(article._id);
  const href = articleHref(article);
  const external = isExternalArticle(article);

  const openArticle = () => {
    if (external) {
      window.open(href, "_blank", "noopener,noreferrer");
      return;
    }
    router.push(href);
  };

  return (
    <article
      onClick={openArticle}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openArticle();
        }
      }}
      role="link"
      tabIndex={0}
      className="group cursor-pointer border-b border-gray-200 py-7 dark:border-gray-800"
    >
      <div className="flex flex-col-reverse gap-5 sm:flex-row sm:gap-8">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
            <SafeImage
              src={article.author.imageUrl}
              fallback="/avatar.svg"
              className="h-6 w-6 rounded-full object-cover"
            />
            {article.source === "sanity" ? (
              <Link href={`/author/${article.author.slug}`}>
                <span
                  onClick={(event) => event.stopPropagation()}
                  className="font-medium hover:underline"
                >
                  {article.author.name}
                </span>
              </Link>
            ) : (
              <span className="font-medium">{article.author.name}</span>
            )}
            {article.source === "local" && (
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-green-700">
                {t("common.local")}
              </span>
            )}
            {external && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white dark:bg-gray-100 dark:text-gray-900">
                Mediam.lk
                <FiExternalLink className="h-2.5 w-2.5" />
              </span>
            )}
          </div>

          <h2 className="mt-2 text-xl font-bold leading-snug text-gray-900 group-hover:text-black sm:text-2xl dark:text-gray-100">
            {article.title}
          </h2>
          {description && (
            <p className="mt-1 line-clamp-2 text-sm text-gray-600 sm:text-base dark:text-gray-400">
              {description}
            </p>
          )}

          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
              <span>{formatDate(article.createdAt, locale)}</span>
              <span aria-hidden>·</span>
              {external ? (
                <span className="inline-flex items-center gap-1 font-medium text-gray-700 dark:text-gray-300">
                  Read on Mediam.lk
                  <FiExternalLink className="h-3 w-3" />
                </span>
              ) : (
                <span>
                  {t("common.minRead", { count: article.readingTime })}
                </span>
              )}
              {article.tags.slice(0, 2).map((tag) => (
                <Link key={tag} href={`/tag/${tagSlug(tag)}`}>
                  <span
                    onClick={(event) => event.stopPropagation()}
                    className="ml-1 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                  >
                    {tag}
                  </span>
                </Link>
              ))}
            </div>

            <div className="flex shrink-0 items-center gap-3 text-gray-500 dark:text-gray-400">
              <button
                type="button"
                aria-label={t("common.clapForStory")}
                onClick={(event) => {
                  event.stopPropagation();
                  clap();
                }}
                className="flex items-center gap-1 text-sm hover:text-gray-900 dark:hover:text-white"
              >
                <FaHandPaper className="h-4 w-4" />
                <span>{claps || ""}</span>
              </button>
              <button
                type="button"
                aria-label={
                  saved
                    ? t("common.removeFromReadingList")
                    : t("common.saveToReadingList")
                }
                onClick={(event) => {
                  event.stopPropagation();
                  toggle(article._id);
                }}
                className="hover:text-gray-900 dark:hover:text-white"
              >
                {saved ? (
                  <BsBookmarkFill className="h-5 w-5 text-green-600" />
                ) : (
                  <BiBookmark className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {showImage && (
          <SafeImage
            src={article.imageUrl}
            className="h-48 w-full rounded object-cover sm:h-32 sm:w-52"
          />
        )}
      </div>
    </article>
  );
}
