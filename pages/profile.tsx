import React, { useMemo } from "react";
import Head from "next/head";
import Link from "next/link";
import Header from "../components/Header";
import { useAppContext } from "../components/context";
import { formatDate } from "../lib/posts";
import {
  useBookmarks,
  useDrafts,
  useFollows,
  useStoredState,
} from "../lib/store";
import { useI18n } from "../lib/i18n";

export default function Profile() {
  const { t, locale } = useI18n();
  const { user } = useAppContext();
  const { drafts } = useDrafts();
  const { ids: bookmarks } = useBookmarks();
  const { follows } = useFollows();
  const [claps] = useStoredState<Record<string, number>>("medium.claps", {});

  const stats = useMemo(
    () => ({
      stories: drafts.filter((draft) => draft.published).length,
      drafts: drafts.filter((draft) => !draft.published).length,
      claps: Object.values(claps).reduce((total, value) => total + value, 0),
      following: follows.length,
      saved: bookmarks.length,
    }),
    [drafts, claps, follows, bookmarks]
  );

  if (!user?.email) {
    return (
      <div className="min-h-screen bg-white pb-20 font-poppins dark:bg-[#191919]">
        <Head>
          <title>{t("nav.profile")} | Mediam.lk</title>
        </Head>
        <Header />
        <div className="wrapper max-w-3xl px-4 pt-[98px] sm:px-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {t("nav.profile")}
          </h1>
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
            {t("profile.signInPrompt")}
          </p>
        </div>
      </div>
    );
  }

  const displayName = user.displayName || t("common.reader");
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-white pb-20 font-poppins dark:bg-[#191919]">
      <Head>
        <title>{displayName} | Mediam.lk</title>
      </Head>
      <Header />
      <div className="wrapper max-w-3xl px-4 pt-[98px] sm:px-6">
        <div className="flex items-center gap-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-600 text-xl text-white">
              {initials}
            </span>
          )}
          <div>
            <h1 className="text-2xl font-bold capitalize text-gray-900 dark:text-gray-100">
              {displayName}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {user.email}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            [t("common.stories"), stats.stories],
            [t("profile.drafts"), stats.drafts],
            [t("profile.claps"), stats.claps],
            [t("nav.following"), stats.following],
            [t("profile.saved"), stats.saved],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-lg border border-gray-200 p-4 dark:border-gray-700"
            >
              <p className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                {value}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {label}
              </p>
            </div>
          ))}
        </div>

        <h2 className="mt-10 text-lg font-semibold text-gray-900 dark:text-gray-100">
          {t("profile.yourStories")}
        </h2>
        {drafts.length === 0 ? (
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
            {t("profile.noStories")}{" "}
            <Link href="/write">
              <span className="text-green-600 hover:text-green-700">
                {t("profile.startStory")}
              </span>
            </Link>
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-gray-200 dark:divide-gray-800">
            {drafts.map((draft) => (
              <li key={draft.id} className="flex items-center gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <Link href={`/draft/${draft.id}`}>
                    <span className="cursor-pointer text-sm font-medium text-gray-900 hover:underline dark:text-gray-100">
                      {draft.title || t("profile.untitled")}
                    </span>
                  </Link>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {draft.published ? t("common.published") : t("common.draft")} ·{" "}
                    {formatDate(draft.createdAt, locale)} · {claps[draft.id] || 0}{" "}{t("profile.claps")}
                  </p>
                </div>
                <Link href={`/write?id=${draft.id}`}>
                  <span className="cursor-pointer text-xs text-green-600 hover:text-green-700">
                    {t("profile.edit")}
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
