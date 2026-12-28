import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import { updateProfile } from "firebase/auth";
import {
  FiAward,
  FiBarChart2,
  FiDollarSign,
  FiEdit3,
  FiFileText,
  FiHome,
  FiLogOut,
  FiSettings,
  FiTrash2,
} from "react-icons/fi";
import Header from "../components/Header";
import { useAppContext } from "../components/context";
import { auth } from "../components/firebase/firebase-config";
import { useI18n } from "../lib/i18n";
import { useAccountCopy } from "../lib/accountCopy";
import { AccountRole, useAccountProfile, useMembership } from "../lib/account";
import { useBookmarks, useDrafts, useFollows, useStoredState } from "../lib/store";
import { formatDate } from "../lib/posts";

const TABS = [
  "overview",
  "stories",
  "stats",
  "earnings",
  "membership",
  "settings",
] as const;
type Tab = (typeof TABS)[number];

const TAB_ICONS: Record<Tab, JSX.Element> = {
  overview: <FiHome className="h-4 w-4" />,
  stories: <FiFileText className="h-4 w-4" />,
  stats: <FiBarChart2 className="h-4 w-4" />,
  earnings: <FiDollarSign className="h-4 w-4" />,
  membership: <FiAward className="h-4 w-4" />,
  settings: <FiSettings className="h-4 w-4" />,
};

export default function DashboardPage() {
  const router = useRouter();
  const { locale } = useI18n();
  const c = useAccountCopy(locale);
  const { user, logout } = useAppContext();
  const { drafts, deleteDraft, setPublished } = useDrafts();
  const [claps] = useStoredState<Record<string, number>>("medium.claps", {});
  const { ids: bookmarks } = useBookmarks();
  const { follows } = useFollows();
  const { membership } = useMembership();
  const { profile, saveProfile } = useAccountProfile();
  const isWriter = profile.role === "writer";
  const visibleTabs: Tab[] = isWriter
    ? [...TABS]
    : ["overview", "membership", "settings"];
  const [tab, setTab] = useState<Tab>("overview");
  const activeTab: Tab = visibleTabs.includes(tab) ? tab : "overview";
  const [notice, setNotice] = useState("");
  const [settingsName, setSettingsName] = useState("");
  const [settingsBio, setSettingsBio] = useState("");
  const [settingsRole, setSettingsRole] = useState<AccountRole>("reader");

  useEffect(() => {
    const value = router.query.tab;
    if (typeof value === "string" && TABS.includes(value as Tab)) {
      setTab(value as Tab);
    }
  }, [router.query.tab]);

  useEffect(() => {
    if (user === null) {
      router.replace(`/signin?next=${encodeURIComponent("/me")}`);
    }
  }, [router, user]);

  const displayName =
    profile.displayName ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    c("writer");

  useEffect(() => {
    setSettingsName(displayName);
    setSettingsBio(profile.bio || "");
    setSettingsRole(profile.role);
  }, [displayName, profile.bio, profile.role]);

  const published = useMemo(
    () => drafts.filter((draft) => draft.published),
    [drafts]
  );
  const unpublished = useMemo(
    () => drafts.filter((draft) => !draft.published),
    [drafts]
  );
  const totalClaps = useMemo(
    () => Object.values(claps).reduce((total, value) => total + value, 0),
    [claps]
  );
  const views = totalClaps * 12;
  const reads = totalClaps * 4;
  const estimatedEarnings = (totalClaps * 0.02).toFixed(2);
  const initials = displayName.slice(0, 2).toUpperCase();

  function changeTab(next: Tab) {
    setTab(next);
    setNotice("");
    router.push({ pathname: "/me", query: { tab: next } }, undefined, {
      shallow: true,
    });
  }

  async function saveSettings() {
    const nextName = settingsName.trim() || displayName;
    saveProfile({
      displayName: nextName,
      bio: settingsBio.trim(),
      role: settingsRole,
    });
    if (auth.currentUser) {
      await updateProfile(auth.currentUser, { displayName: nextName });
    }
    setNotice(c("savedChanges"));
  }

  if (!user?.email) {
    return (
      <div className="min-h-screen bg-white pb-20 font-poppins dark:bg-[#191919]">
        <Head>
          <title>{isWriter ? c("dashboard") : c("account")} | Mediam.lk</title>
        </Head>
        <Header />
        <div className="wrapper max-w-3xl px-4 pt-[110px] sm:px-6">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {c("signInRequired")}
          </p>
        </div>
      </div>
    );
  }

  const planLabel =
    membership.plan === "free"
      ? c("freePlan")
      : membership.plan === "friend"
      ? c("friendPlan")
      : c("memberPlan");

  const statCards = [
    { label: c("published"), value: published.length },
    { label: c("drafts"), value: unpublished.length },
    { label: c("claps"), value: totalClaps },
    { label: c("followers"), value: follows.length },
    { label: c("saved"), value: bookmarks.length },
  ];

  const membershipCard = (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-[#242424]">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">
        {c("membershipPlan")}
      </p>
      <p className="mt-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
        {planLabel}
      </p>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
        {membership.plan === "free"
          ? c("memberPerks")
          : membership.plan === "friend"
          ? c("friendPerks")
          : c("memberPerks")}
      </p>
      <Link href="/membership">
        <span className="mt-4 inline-flex rounded-full border border-green-700 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-700 hover:text-white dark:border-green-500 dark:text-green-400">
          {membership.plan === "free" ? c("becomeMember") : c("manage")}
        </span>
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f7f5] pb-20 font-poppins dark:bg-[#191919]">
      <Head>
        <title>{isWriter ? c("dashboard") : c("account")} | Mediam.lk</title>
      </Head>
      <Header />

      <main className="wrapper max-w-6xl px-4 pt-[110px] sm:px-6">
        <div className="flex flex-col gap-8 lg:flex-row">
          <aside className="lg:w-60 lg:shrink-0">
            <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-[#242424]">
              <div className="flex items-center gap-3 px-2 py-3">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-700 text-sm font-semibold text-white">
                    {initials}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {displayName}
                  </p>
                  <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                    {profile.role === "writer" ? c("writerRole") : c("readerRole")}
                  </p>
                </div>
              </div>
              <div className="my-2 border-b border-gray-200 dark:border-gray-700" />
              <nav className="space-y-1">
                {visibleTabs.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => changeTab(item)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                      activeTab === item
                        ? "bg-green-50 font-semibold text-green-800 dark:bg-green-950/40 dark:text-green-300"
                        : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                    }`}
                  >
                    {TAB_ICONS[item]}
                    {c(item)}
                  </button>
                ))}
              </nav>
              <div className="my-2 border-b border-gray-200 dark:border-gray-700" />
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <FiLogOut className="h-4 w-4" />
                {c("signOut")}
              </button>
            </div>
          </aside>

          <section className="min-w-0 flex-1">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-green-700 dark:text-green-400">
                  {isWriter ? c("dashboard") : c("account")}
                </p>
                <h1 className="mt-2 text-3xl font-semibold text-gray-900 dark:text-gray-100">
                  {c("welcome")}, {displayName}
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600 dark:text-gray-300">
                  {profile.role === "writer"
                    ? c("dashboardSubtitle")
                    : c("readerDashboardSubtitle")}
                </p>
              </div>
              {isWriter ? (
                <Link href="/write">
                  <span className="inline-flex items-center gap-2 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800">
                    <FiEdit3 className="h-4 w-4" />
                    {c("writeStory")}
                  </span>
                </Link>
              ) : (
                <Link href="/">
                  <span className="inline-flex items-center gap-2 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800">
                    <FiHome className="h-4 w-4" />
                    {c("exploreStories")}
                  </span>
                </Link>
              )}
            </div>

            {notice ? (
              <p className="mt-6 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800 dark:bg-green-950/40 dark:text-green-300">
                {notice}
              </p>
            ) : null}

            {activeTab === "overview" ? (
              <div className="mt-8 space-y-6">
                {isWriter ? (
                  <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {statCards.map((card) => (
                    <div
                      key={card.label}
                      className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-[#242424]"
                    >
                      <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                        {card.value}
                      </p>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {card.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
                  <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-[#242424]">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        {c("recentStories")}
                      </h2>
                      <button
                        type="button"
                        onClick={() => changeTab("stories")}
                        className="text-sm font-medium text-green-700 hover:text-green-800 dark:text-green-400"
                      >
                        {c("view")}
                      </button>
                    </div>
                    {drafts.length === 0 ? (
                      <div className="mt-6 rounded-xl border border-dashed border-gray-300 p-6 text-center dark:border-gray-700">
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          {c("noStories")}
                        </p>
                        <Link href="/write">
                          <span className="mt-3 inline-block text-sm font-semibold text-green-700 dark:text-green-400">
                            {c("startWriting")}
                          </span>
                        </Link>
                      </div>
                    ) : (
                      <div className="mt-3 divide-y divide-gray-200 dark:divide-gray-800">
                        {drafts.slice(0, 4).map((draft) => (
                          <div
                            key={draft.id}
                            className="flex items-center justify-between gap-4 py-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                                {draft.title || c("draft")}
                              </p>
                              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                {formatDate(draft.createdAt, locale)} ·{" "}
                                {draft.published ? c("published") : c("draft")}
                              </p>
                            </div>
                            <Link href={`/write?id=${draft.id}`}>
                              <span className="text-xs font-medium text-green-700 dark:text-green-400">
                                {c("edit")}
                              </span>
                            </Link>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    {membershipCard}

                    <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-[#242424]">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">
                        {c("partnerProgram")}
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-gray-100">
                        ${estimatedEarnings}
                      </p>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {c("estimatedEarnings")}
                      </p>
                      <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
                        {c("partnerProgramBody")}
                      </p>
                      <button
                        type="button"
                        onClick={() => changeTab("earnings")}
                        className="mt-4 text-sm font-semibold text-green-700 dark:text-green-400"
                      >
                        {c("joinPartner")}
                      </button>
                    </div>
                  </div>
                </div>
                  </>
                ) : (
                  <>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Link href="/reading-list">
                        <div className="rounded-xl border border-gray-200 bg-white p-4 transition hover:border-green-600 dark:border-gray-700 dark:bg-[#242424]">
                          <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                            {bookmarks.length}
                          </p>
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {c("saved")}
                          </p>
                        </div>
                      </Link>
                      <Link href="/following">
                        <div className="rounded-xl border border-gray-200 bg-white p-4 transition hover:border-green-600 dark:border-gray-700 dark:bg-[#242424]">
                          <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                            {follows.length}
                          </p>
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {c("followers")}
                          </p>
                        </div>
                      </Link>
                      <Link href="/membership">
                        <div className="rounded-xl border border-gray-200 bg-white p-4 transition hover:border-green-600 dark:border-gray-700 dark:bg-[#242424]">
                          <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                            {planLabel}
                          </p>
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {c("membershipPlan")}
                          </p>
                        </div>
                      </Link>
                    </div>

                    <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
                      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-[#242424]">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                          {c("readerDashboard")}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                          {c("readerDashboardSubtitle")}
                        </p>
                        <div className="mt-5 flex flex-wrap gap-2">
                          <Link href="/reading-list">
                            <span className="inline-flex rounded-full border border-green-700 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-700 hover:text-white dark:border-green-500 dark:text-green-400">
                              {c("saved")}
                            </span>
                          </Link>
                          <Link href="/following">
                            <span className="inline-flex rounded-full border border-green-700 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-700 hover:text-white dark:border-green-500 dark:text-green-400">
                              {c("followers")}
                            </span>
                          </Link>
                          <Link href="/">
                            <span className="inline-flex rounded-full border border-green-700 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-700 hover:text-white dark:border-green-500 dark:text-green-400">
                              {c("exploreStories")}
                            </span>
                          </Link>
                        </div>
                      </div>
                      <div className="space-y-4">{membershipCard}</div>
                    </div>
                  </>
                )}
              </div>
            ) : null}

            {activeTab === "stories" ? (
              <div className="mt-8 rounded-2xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-[#242424]">
                <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-6 sm:flex-row sm:items-center dark:border-gray-700">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {c("yourStories")}
                  </h2>
                  <Link href="/write">
                    <span className="text-sm font-semibold text-green-700 dark:text-green-400">
                      {c("writeStory")}
                    </span>
                  </Link>
                </div>
                {drafts.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {c("noDrafts")}
                    </p>
                    <Link href="/write">
                      <span className="mt-3 inline-block text-sm font-semibold text-green-700 dark:text-green-400">
                        {c("startWriting")}
                      </span>
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200 dark:divide-gray-800">
                    {drafts.map((draft) => (
                      <div
                        key={draft.id}
                        className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
                              {draft.title || c("draft")}
                            </p>
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                              {draft.published ? c("published") : c("draft")}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-1 text-xs text-gray-500 dark:text-gray-400">
                            {draft.description || c("draft")}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {formatDate(draft.createdAt, locale)} ·{" "}
                            {claps[draft.id] || 0} {c("claps")}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`/write?id=${draft.id}`}>
                            <span className="rounded-full border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-gray-500 dark:border-gray-600 dark:text-gray-200">
                              {c("edit")}
                            </span>
                          </Link>
                          <Link
                            href={
                              draft.published
                                ? `/post/${draft.id}`
                                : `/draft/${draft.id}`
                            }
                          >
                            <span className="rounded-full border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-gray-500 dark:border-gray-600 dark:text-gray-200">
                              {c("view")}
                            </span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => setPublished(draft.id, !draft.published)}
                            className="rounded-full border border-green-700 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-700 hover:text-white dark:border-green-500 dark:text-green-400"
                          >
                            {draft.published ? c("unpublish") : c("publish")}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteDraft(draft.id)}
                            className="rounded-full border border-red-200 p-1.5 text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/30"
                            aria-label={c("delete")}
                          >
                            <FiTrash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {activeTab === "stats" ? (
              <div className="mt-8 space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    [c("views"), views],
                    [c("reads"), reads],
                    [c("claps"), totalClaps],
                    [c("followers"), follows.length],
                  ].map(([label, value]) => (
                    <div
                      key={String(label)}
                      className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-[#242424]"
                    >
                      <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                        {value}
                      </p>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-[#242424]">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {c("engagement")}
                  </h2>
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    {c("analyticsNote")}
                  </p>
                  {drafts.length === 0 ? (
                    <p className="mt-6 text-sm text-gray-600 dark:text-gray-300">
                      {c("noStories")}
                    </p>
                  ) : (
                    <div className="mt-6 space-y-4">
                      {drafts.map((draft) => {
                        const value = claps[draft.id] || 0;
                        const max = Math.max(
                          1,
                          ...drafts.map((item) => claps[item.id] || 0)
                        );
                        return (
                          <div key={draft.id}>
                            <div className="flex items-center justify-between gap-4 text-xs text-gray-600 dark:text-gray-300">
                              <span className="truncate">{draft.title}</span>
                              <span>{value}</span>
                            </div>
                            <div className="mt-1 h-2 rounded-full bg-gray-100 dark:bg-gray-800">
                              <div
                                className="h-2 rounded-full bg-green-700 dark:bg-green-500"
                                style={{ width: `${Math.max(4, (value / max) * 100)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : null}

            {activeTab === "earnings" ? (
              <div className="mt-8 space-y-6">
                <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-[#242424]">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">
                    {c("estimatedEarnings")}
                  </p>
                  <p className="mt-3 text-4xl font-semibold text-gray-900 dark:text-gray-100">
                    ${estimatedEarnings}
                  </p>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                    {c("partnerNote")}
                  </p>
                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    {[
                      [c("views"), views],
                      [c("reads"), reads],
                      [c("claps"), totalClaps],
                    ].map(([label, value]) => (
                      <div
                        key={String(label)}
                        className="rounded-xl bg-gray-50 p-4 dark:bg-gray-900/50"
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
                  <button
                    type="button"
                    className="mt-6 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
                  >
                    {c("joinPartner")}
                  </button>
                </div>
                <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-[#242424]">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {c("billingHistory")}
                  </h2>
                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
                    {c("noBilling")}
                  </p>
                </div>
              </div>
            ) : null}

            {activeTab === "membership" ? (
              <div className="mt-8 space-y-6">
                <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-[#242424]">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">
                        {c("membershipPlan")}
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold text-gray-900 dark:text-gray-100">
                        {planLabel}
                      </h2>
                      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                        {membership.plan === "free"
                          ? c("memberPerks")
                          : membership.plan === "friend"
                          ? c("friendPerks")
                          : c("memberPerks")}
                      </p>
                      {membership.renewsAt ? (
                        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                          {c("renews")}: {formatDate(membership.renewsAt, locale)}
                        </p>
                      ) : null}
                    </div>
                    <Link href="/membership">
                      <span className="inline-flex rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800">
                        {membership.plan === "free"
                          ? c("becomeMember")
                          : c("manageMembership")}
                      </span>
                    </Link>
                  </div>
                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    {[c("unlimitedAccess"), c("noAds"), c("writerTools")].map((item) => (
                      <div
                        key={item}
                        className="rounded-xl bg-gray-50 p-4 text-sm font-medium text-gray-700 dark:bg-gray-900/50 dark:text-gray-300"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {activeTab === "settings" ? (
              <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-[#242424]">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {c("accountSettings")}
                  </h2>
                  <div className="mt-5 space-y-4">
                    <label className="block text-sm font-medium text-gray-800 dark:text-gray-200">
                      {c("displayName")}
                      <input
                        value={settingsName}
                        onChange={(event) => setSettingsName(event.target.value)}
                        className="mt-2 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-green-600 dark:border-gray-600"
                      />
                    </label>
                    <label className="block text-sm font-medium text-gray-800 dark:text-gray-200">
                      {c("bio")}
                      <textarea
                        value={settingsBio}
                        onChange={(event) => setSettingsBio(event.target.value)}
                        rows={4}
                        className="mt-2 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm outline-none focus:border-green-600 dark:border-gray-600"
                      />
                    </label>
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                        {c("role")}
                      </p>
                      <div className="mt-2 flex gap-2">
                        {(["reader", "writer"] as AccountRole[]).map((value) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setSettingsRole(value)}
                            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                              settingsRole === value
                                ? "bg-green-700 text-white"
                                : "border border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-200"
                            }`}
                          >
                            {value === "writer" ? c("writerRole") : c("readerRole")}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={saveSettings}
                      className="rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
                    >
                      {c("saveChanges")}
                    </button>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-[#242424]">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">
                      {c("account")}
                    </p>
                    <p className="mt-3 text-sm font-medium text-gray-900 dark:text-gray-100">
                      {c("emailLabel")}
                    </p>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      {user.email}
                    </p>
                    <p className="mt-4 text-sm font-medium text-gray-900 dark:text-gray-100">
                      {c("membershipPlan")}
                    </p>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      {planLabel}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-[#242424]">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {c("publicProfile")}
                    </h3>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                      {profile.bio || c("writerDesc")}
                    </p>
                    <Link href="/profile">
                      <span className="mt-3 inline-block text-sm font-semibold text-green-700 dark:text-green-400">
                        {c("view")}
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            ) : null}
          </section>
        </div>
      </main>
    </div>
  );
}
