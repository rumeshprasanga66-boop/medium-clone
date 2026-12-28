import React, { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { nanoid } from "nanoid";
import Header from "../components/Header";
import { useAppContext } from "../components/context";
import { Draft, formatDate, readingTime } from "../lib/posts";
import { useDrafts } from "../lib/store";
import { useI18n } from "../lib/i18n";

const EMPTY = {
  title: "",
  description: "",
  body: "",
  tags: "",
  imageUrl: "",
};

export default function Write() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const { user } = useAppContext();
  const { drafts, saveDraft, deleteDraft, setPublished } = useDrafts();
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const id = typeof router.query.id === "string" ? router.query.id : null;
    if (!id) {
      setEditingId(null);
      setForm(EMPTY);
      return;
    }
    const draft = drafts.find((item) => item.id === id);
    if (draft) {
      setEditingId(draft.id);
      setForm({
        title: draft.title,
        description: draft.description,
        body: draft.body,
        tags: draft.tags.join(", "),
        imageUrl: draft.imageUrl,
      });
    }
  }, [router.query.id, drafts]);

  const words = useMemo(
    () => form.body.trim().split(/\s+/).filter(Boolean).length,
    [form.body]
  );

  function update(field: keyof typeof EMPTY, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function buildDraft(published: boolean): Draft | null {
    if (!form.title.trim() || !form.body.trim()) {
      setNotice(t("write.noticeMissing"));
      return null;
    }
    const existing = drafts.find((item) => item.id === editingId);
    const draft: Draft = {
      id: editingId || nanoid(10),
      title: form.title.trim(),
      description: form.description.trim(),
      body: form.body,
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 3),
      imageUrl: form.imageUrl.trim(),
      createdAt: existing?.createdAt || new Date().toISOString(),
      published,
      authorName: existing?.authorName || user?.displayName || "You",
    };
    saveDraft(draft);
    setEditingId(draft.id);
    return draft;
  }

  function handleSave() {
    const draft = buildDraft(false);
    if (draft) setNotice(t("write.noticeSaved"));
  }

  function handlePublish() {
    const draft = buildDraft(true);
    if (draft) router.push(`/draft/${draft.id}`);
  }

  return (
    <div className="min-h-screen bg-white pb-20 font-poppins dark:bg-[#191919]">
      <Head>
        <title>{editingId ? t("write.editStory") : t("common.newStory")} | Mediam.lk</title>
      </Head>
      <Header />
      <div className="wrapper max-w-5xl px-4 pt-[98px] sm:px-6">
        <div className="flex flex-col gap-8 lg:flex-row">
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {editingId ? t("write.editStory") : t("common.newStory")}
              </h1>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {t("write.words", {
                  words,
                  minutes: readingTime(form.body),
                })}
              </span>
            </div>

            <input
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder={t("write.titlePlaceholder")}
              className="mt-6 w-full border-b border-gray-200 bg-transparent pb-3 text-3xl font-bold text-gray-900 outline-none placeholder:text-gray-400 dark:border-gray-800 dark:text-gray-100"
            />
            <input
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder={t("write.subtitlePlaceholder")}
              className="mt-4 w-full border-b border-gray-200 bg-transparent pb-3 text-lg text-gray-700 outline-none placeholder:text-gray-400 dark:border-gray-800 dark:text-gray-300"
            />

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs text-gray-500 dark:text-gray-400">
                {t("write.topicsLabel")}
                <input
                  value={form.tags}
                  onChange={(event) => update("tags", event.target.value)}
                  placeholder={t("write.topicsPlaceholder")}
                  className="mt-1 w-full rounded border border-gray-300 bg-transparent px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-900 dark:border-gray-700 dark:text-gray-100"
                />
              </label>
              <label className="text-xs text-gray-500 dark:text-gray-400">
                {t("write.coverLabel")}
                <input
                  value={form.imageUrl}
                  onChange={(event) => update("imageUrl", event.target.value)}
                  placeholder={t("write.coverPlaceholder")}
                  className="mt-1 w-full rounded border border-gray-300 bg-transparent px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-900 dark:border-gray-700 dark:text-gray-100"
                />
              </label>
            </div>

            <textarea
              value={form.body}
              onChange={(event) => update("body", event.target.value)}
              placeholder={t("write.bodyPlaceholder")}
              rows={18}
              className="mt-6 w-full resize-y rounded-lg border border-gray-200 bg-transparent p-4 text-base leading-relaxed text-gray-900 outline-none focus:border-gray-400 dark:border-gray-800 dark:text-gray-100"
            />

            {notice && (
              <p className="mt-3 text-sm text-green-700 dark:text-green-400">
                {notice}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handlePublish}
                className="rounded-full bg-green-600 px-6 py-2 text-sm text-white hover:bg-green-700"
              >
                {t("common.publish")}
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="rounded-full border border-gray-300 px-5 py-2 text-sm text-gray-800 hover:border-gray-500 dark:border-gray-700 dark:text-gray-200"
              >
                {t("common.saveDraft")}
              </button>
              {editingId && (
                <Link href={`/draft/${editingId}`}>
                  <span className="cursor-pointer text-sm text-gray-600 hover:underline dark:text-gray-400">
                    {t("common.preview")}
                  </span>
                </Link>
              )}
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(EMPTY);
                    router.push("/write");
                  }}
                  className="text-sm text-gray-600 hover:underline dark:text-gray-400"
                >
                  {t("common.newStory")}
                </button>
              )}
            </div>
            <p className="mt-4 text-xs text-gray-500 dark:text-gray-500">
              {t("write.note")}
            </p>
          </div>

          <aside className="w-full lg:w-72">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              {t("write.yourDrafts")}
            </h2>
            <div className="mt-3 space-y-3">
              {drafts.map((draft) => (
                <div
                  key={draft.id}
                  className="rounded-lg border border-gray-200 p-4 dark:border-gray-800"
                >
                  <p className="line-clamp-2 font-medium text-gray-900 dark:text-gray-100">
                    {draft.title || t("common.untitled")}
                  </p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {draft.published ? t("common.published") : t("common.draft")}{" "}
                    · {formatDate(draft.createdAt, locale)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs">
                    <Link href={`/write?id=${draft.id}`}>
                      <span className="cursor-pointer text-green-700 hover:underline">
                        {t("common.edit")}
                      </span>
                    </Link>
                    <Link href={`/draft/${draft.id}`}>
                      <span className="cursor-pointer text-gray-600 hover:underline dark:text-gray-400">
                        {t("common.view")}
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPublished(draft.id, !draft.published)}
                      className="text-gray-600 hover:underline dark:text-gray-400"
                    >
                      {draft.published
                        ? t("common.unpublish")
                        : t("common.publish")}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteDraft(draft.id)}
                      className="text-red-600 hover:underline"
                    >
                      {t("common.delete")}
                    </button>
                  </div>
                </div>
              ))}
              {drafts.length === 0 && (
                <p className="rounded-lg border border-dashed border-gray-300 p-4 text-xs text-gray-500 dark:border-gray-700">
                  {t("write.noDrafts")}
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
