import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { draftToArticle, Draft, Article } from "./posts";

const STORE_EVENT = "medium-store-change";

function readValue<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeValue<T>(key: string, value: T): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(STORE_EVENT));
  return true;
}

export function useStoredState<T>(key: string, fallback: T) {
  const fallbackRef = useRef(fallback);
  const [value, setValue] = useState<T>(fallback);

  useEffect(() => {
    const sync = () => setValue(readValue(key, fallbackRef.current));
    sync();
    window.addEventListener(STORE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STORE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [key]);

  const update = useCallback(
    (next: T | ((previous: T) => T)) => {
      const current = readValue(key, fallbackRef.current);
      const resolved =
        typeof next === "function"
          ? (next as (previous: T) => T)(current)
          : next;
      setValue(resolved);
      writeValue(key, resolved);
    },
    [key]
  );

  return [value, update] as const;
}

export function useBookmarks() {
  const [ids, setIds] = useStoredState<string[]>("medium.bookmarks", []);
  const toggle = useCallback(
    (id: string) =>
      setIds((previous) =>
        previous.includes(id)
          ? previous.filter((item) => item !== id)
          : [id, ...previous]
      ),
    [setIds]
  );
  const has = useCallback((id: string) => ids.includes(id), [ids]);
  return { ids, toggle, has, count: ids.length };
}

export function useClaps(postId: string) {
  const [claps, setClaps] = useStoredState<Record<string, number>>(
    "medium.claps",
    {}
  );
  const clap = useCallback(() => {
    setClaps((previous) => ({
      ...previous,
      [postId]: Math.min(50, (previous[postId] || 0) + 1),
    }));
  }, [postId, setClaps]);
  return { claps: claps[postId] || 0, clap };
}

export function useFollows() {
  const [slugs, setSlugs] = useStoredState<string[]>("medium.follows", []);
  const toggle = useCallback(
    (slug: string) =>
      setSlugs((previous) =>
        previous.includes(slug)
          ? previous.filter((item) => item !== slug)
          : [slug, ...previous]
      ),
    [setSlugs]
  );
  const isFollowing = useCallback(
    (slug: string) => slugs.includes(slug),
    [slugs]
  );
  return { follows: slugs, toggle, isFollowing, count: slugs.length };
}

export type Theme = "light" | "dark";

function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    const stored = readValue<Theme | null>("medium.theme", null);
    const initial: Theme =
      stored || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setThemeState(initial);
    applyTheme(initial);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    writeValue("medium.theme", next);
    applyTheme(next);
  }, []);

  const toggle = useCallback(
    () => setTheme(theme === "dark" ? "light" : "dark"),
    [theme, setTheme]
  );

  return { theme, setTheme, toggle };
}

export function useArticleFont() {
  const [size, setSize] = useStoredState<number>("medium.fontSize", 20);
  return {
    size,
    increase: () => setSize((previous) => Math.min(30, previous + 2)),
    decrease: () => setSize((previous) => Math.max(14, previous - 2)),
    reset: () => setSize(20),
  };
}

export function useDrafts() {
  const [drafts, setDrafts] = useStoredState<Draft[]>("medium.drafts", []);

  const saveDraft = useCallback(
    (draft: Draft) => {
      const previous = readValue<Draft[]>("medium.drafts", []);
      const exists = previous.some((item) => item.id === draft.id);
      const next = exists
        ? previous.map((item) => (item.id === draft.id ? draft : item))
        : [draft, ...previous];
      const stored = writeValue("medium.drafts", next);
      if (stored) setDrafts(next);
      return stored;
    },
    [setDrafts]
  );

  const deleteDraft = useCallback(
    (id: string) =>
      setDrafts((previous) => previous.filter((item) => item.id !== id)),
    [setDrafts]
  );

  const setPublished = useCallback(
    (id: string, published: boolean) =>
      setDrafts((previous) =>
        previous.map((item) => (item.id === id ? { ...item, published } : item))
      ),
    [setDrafts]
  );

  return { drafts, saveDraft, deleteDraft, setPublished };
}

export function useAllArticles(articles: Article[]) {
  const { drafts } = useDrafts();
  return useMemo(() => {
    const local = drafts
      .filter((draft) => draft.published)
      .map((draft) => draftToArticle(draft));
    return [...local, ...articles];
  }, [drafts, articles]);
}

export interface LocalComment {
  _id: string;
  name: string;
  comment: string;
  _createdAt: string;
  local: true;
}

export function loadLocalComments(postId: string): LocalComment[] {
  return readValue<LocalComment[]>(`medium.comments.${postId}`, []);
}

export function saveLocalComment(postId: string, comment: LocalComment) {
  const comments = [comment, ...loadLocalComments(postId)];
  writeValue(`medium.comments.${postId}`, comments);
  return comments;
}
