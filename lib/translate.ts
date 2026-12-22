import { useEffect, useState } from "react";
import {
  MANUAL_SI_TRANSLATIONS,
  manualTranslationBlocks,
} from "./manualTranslations";

const cache = new Map<string, string>();

function shouldRetry(source: string, translation: string) {
  return (
    source.trim().split(/\s+/).length >= 2 &&
    translation.trim().toLowerCase() === source.trim().toLowerCase()
  );
}

async function requestTranslations(texts: string[], target: string) {
  const response = await fetch("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ texts, target }),
  });
  if (!response.ok) throw new Error("Translation failed");
  const data = await response.json();
  if (
    !Array.isArray(data.translations) ||
    data.translations.length !== texts.length
  ) {
    throw new Error("Unexpected translation response");
  }
  return data.translations as string[];
}

async function translateTexts(texts: string[], target: string) {
  const missing = Array.from(
    new Set(
      texts.filter((text) => text.trim() && !cache.has(`${target}:${text}`))
    )
  );

  if (missing.length) {
    let translations = await requestTranslations(missing, target);
    const retry = missing.filter((text, index) =>
      shouldRetry(text, translations[index])
    );

    if (retry.length) {
      await new Promise((resolve) => setTimeout(resolve, 700));
      const retried = await requestTranslations(retry, target);
      translations = missing.map((text, index) => {
        const retryIndex = retry.indexOf(text);
        return retryIndex >= 0 ? retried[retryIndex] : translations[index];
      });
    }

    missing.forEach((text, index) => {
      if (!shouldRetry(text, translations[index])) {
        cache.set(`${target}:${text}`, translations[index] || text);
      }
    });
  }

  return texts.map((text) => cache.get(`${target}:${text}`) || text);
}

interface TextRef {
  block: number;
  child: number;
}

function collectPortableText(blocks: any[]) {
  const refs: TextRef[] = [];
  const texts: string[] = [];

  blocks.forEach((block, blockIndex) => {
    if (block?._type !== "block" || !Array.isArray(block.children)) return;
    block.children.forEach((child: any, childIndex: number) => {
      if (typeof child?.text === "string" && child.text.trim()) {
        refs.push({ block: blockIndex, child: childIndex });
        texts.push(child.text);
      }
    });
  });

  return { refs, texts };
}

function applyPortableText(blocks: any[], refs: TextRef[], translations: string[]) {
  const copy = blocks.map((block) => ({
    ...block,
    children: Array.isArray(block.children)
      ? block.children.map((child: any) => ({ ...child }))
      : block.children,
  }));

  refs.forEach((ref, index) => {
    copy[ref.block].children[ref.child].text = translations[index];
  });

  return copy;
}

export function useTranslatedText(text: string, locale: string) {
  const [translated, setTranslated] = useState(text);

  useEffect(() => {
    if (locale === "en" || !text.trim()) {
      setTranslated(text);
      return;
    }

    let cancelled = false;
    translateTexts([text], locale)
      .then(([value]) => {
        if (!cancelled) setTranslated(value || text);
      })
      .catch(() => {
        if (!cancelled) setTranslated(text);
      });

    return () => {
      cancelled = true;
    };
  }, [locale, text]);

  return translated;
}

export function useTranslatedPortableText(blocks: any[], locale: string) {
  const [translated, setTranslated] = useState(blocks);

  useEffect(() => {
    if (locale === "en") {
      setTranslated(blocks);
      return;
    }

    const { refs, texts } = collectPortableText(blocks || []);
    if (!texts.length) {
      setTranslated(blocks);
      return;
    }

    let cancelled = false;
    translateTexts(texts, locale)
      .then((values) => {
        if (!cancelled) setTranslated(applyPortableText(blocks, refs, values));
      })
      .catch(() => {
        if (!cancelled) setTranslated(blocks);
      });

    return () => {
      cancelled = true;
    };
  }, [blocks, locale]);

  return translated;
}

export function useTranslatedPost(
  post: { _id?: string; body?: any[]; description?: string },
  locale: string,
  slug?: string
) {
  const blocks = post.body || [];
  const [state, setState] = useState({
    body: blocks,
    description: post.description || "",
    translating: false,
  });

  useEffect(() => {
    if (locale === "en") {
      setState({
        body: post.body || [],
        description: post.description || "",
        translating: false,
      });
      return;
    }

    const manual =
      locale === "si" && slug ? MANUAL_SI_TRANSLATIONS[slug] : undefined;
    if (manual) {
      setState({
        body: manualTranslationBlocks(manual, `manual-${slug}`),
        description: manual.description || post.description || "",
        translating: false,
      });
      return;
    }

    let cancelled = false;
    const { refs, texts } = collectPortableText(post.body || []);
    const payload = [...texts, post.description || ""];

    setState((current) => ({ ...current, translating: true }));
    translateTexts(payload, locale)
      .then((translations) => {
        if (cancelled) return;
        setState({
          body: applyPortableText(
            post.body || [],
            refs,
            translations.slice(0, -1)
          ),
          description: translations[translations.length - 1] || post.description || "",
          translating: false,
        });
      })
      .catch(() => {
        if (!cancelled) {
          setState({
            body: post.body || [],
            description: post.description || "",
            translating: false,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [locale, post._id, slug]);

  return state;
}

interface MarkdownPart {
  raw?: string;
  prefix?: string;
  text?: string;
}

function splitMarkdown(body: string): MarkdownPart[] {
  let inCode = false;

  return body.split("\n").map((line) => {
    if (line.trim().startsWith("```")) {
      inCode = !inCode;
      return { raw: line };
    }
    if (inCode || !line.trim()) return { raw: line };
    if (/^\s*(!\[|\[.*\]\(|---|___|\*\*\*)/.test(line)) return { raw: line };

    const match = line.match(/^(\s*(?:#{1,6}\s+|[-*+]\s+|\d+\.\s+|>\s*)?)(.*)$/);
    const prefix = match?.[1] || "";
    const text = match?.[2] || "";
    if (!/[A-Za-z]/.test(text) || /\[[^\]]*\]\([^)]*\)|`/.test(text)) {
      return { raw: line };
    }
    return { prefix, text };
  });
}

export function useTranslatedMarkdown(body: string, locale: string) {
  const [translated, setTranslated] = useState(body);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    if (locale === "en") {
      setTranslated(body);
      setTranslating(false);
      return;
    }

    let cancelled = false;
    const parts = splitMarkdown(body);
    const texts = parts
      .filter((part) => part.text !== undefined)
      .map((part) => part.text as string);

    if (!texts.length) {
      setTranslated(body);
      return;
    }

    setTranslating(true);
    translateTexts(texts, locale)
      .then((translations) => {
        if (cancelled) return;
        let index = 0;
        setTranslated(
          parts
            .map((part) =>
              part.text !== undefined
                ? `${part.prefix || ""}${translations[index++]}`
                : part.raw
            )
            .join("\n")
        );
      })
      .catch(() => {
        if (!cancelled) setTranslated(body);
      })
      .finally(() => {
        if (!cancelled) setTranslating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [body, locale]);

  return { body: translated, translating };
}
