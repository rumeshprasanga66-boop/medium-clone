import { sanityClient, urlFor } from "../sanity";
import { MEDIUM_ARTICLES } from "./mediumArticles";

export interface ArticleAuthor {
  name: string;
  slug: string;
  imageUrl: string;
  bio?: any[];
}

export interface Article {
  _id: string;
  title: string;
  description: string;
  slug: string;
  imageUrl: string;
  author: ArticleAuthor;
  tags: string[];
  body: any[];
  createdAt: string;
  readingTime: number;
  searchText: string;
  source: "sanity" | "local" | "medium";
  externalUrl?: string;
}

export interface Draft {
  id: string;
  title: string;
  description: string;
  body: string;
  tags: string[];
  imageUrl: string;
  createdAt: string;
  published: boolean;
  authorName: string;
}

export const PLACEHOLDER_IMAGE = "/placeholder.svg";
export const PLACEHOLDER_AVATAR = "/avatar.svg";

const ARTICLE_QUERY = `*[_type == "post"] | order(_createdAt desc){
  _id,
  _createdAt,
  title,
  description,
  mainImage,
  slug,
  body,
  "author": author->{name, image, slug, bio},
  "categories": categories[]->title
}`;

const TAG_RULES: [RegExp, string][] = [
  [/\bnext(\.|\s)?js\b/i, "Next.js"],
  [/\breact\b/i, "React"],
  [/\bjavascript\b|\bjs\b/i, "JavaScript"],
  [/\btypescript\b/i, "TypeScript"],
  [/\bcss\b|\btailwind\b/i, "CSS"],
  [/\bicon/i, "Design"],
  [/\bdesign\b|\bui\b/i, "Design"],
  [/\bperformance\b|\bfast\b|\bspeed\b/i, "Performance"],
  [/\bproductiv/i, "Productivity"],
  [/\bcareer\b|\bjob\b|\bhire\b/i, "Career"],
];

export function blockText(blocks: any): string {
  if (!Array.isArray(blocks)) return "";
  return blocks
    .map((block) =>
      Array.isArray(block?.children)
        ? block.children.map((child: any) => child?.text || "").join(" ")
        : ""
    )
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function inferTags(
  title: string,
  description = "",
  bodyText = "",
  categories?: string[]
): string[] {
  if (categories && categories.length) return categories.slice(0, 3);
  const haystack = `${title} ${description} ${bodyText.slice(0, 2000)}`;
  const tags: string[] = [];
  for (const [pattern, tag] of TAG_RULES) {
    if (pattern.test(haystack) && !tags.includes(tag)) tags.push(tag);
    if (tags.length === 3) break;
  }
  return tags.length ? tags : ["Web Development"];
}

export function tagSlug(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatDate(value?: string, lang = "en"): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const months =
    lang === "si"
      ? ["ජන", "පෙබ", "මාර්", "අප්‍රේ", "මැයි", "ජූනි", "ජූලි", "අගෝ", "සැප්", "ඔක්", "නොවැ", "දෙසැ"]
      : lang === "ta"
      ? ["ஜன", "பிப்", "மார்", "ஏப்", "மே", "ஜூன்", "ஜூலை", "ஆக", "செப்", "அக்", "நவ", "டிச"]
      : lang === "ro"
      ? ["ian.", "feb.", "mar.", "apr.", "mai", "iun.", "iul.", "aug.", "sept.", "oct.", "nov.", "dec."]
      : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const day = date.getDate();
  const year = date.getFullYear();
  const month = months[date.getMonth()];
  return lang === "en" ? `${month} ${day}, ${year}` : `${day} ${month} ${year}`;
}

export function toArticle(post: any): Article {
  const bodyText = blockText(post?.body);
  const description = post?.description || "";
  const tags = inferTags(
    post?.title || "",
    description,
    bodyText,
    post?.categories
  );
  const authorName = post?.author?.name || "Unknown author";
  const authorSlug = post?.author?.slug?.current || tagSlug(authorName);
  return {
    _id: post?._id,
    title: post?.title || "Untitled",
    description,
    slug: post?.slug?.current || post?._id,
    imageUrl: post?.mainImage
      ? urlFor(post.mainImage).width(1400).url()
      : PLACEHOLDER_IMAGE,
    author: {
      name: authorName,
      slug: authorSlug,
      imageUrl: post?.author?.image
        ? urlFor(post.author.image).width(200).height(200).url()
        : PLACEHOLDER_AVATAR,
      bio: post?.author?.bio || [],
    },
    tags,
    body: Array.isArray(post?.body) ? post.body : [],
    createdAt: post?._createdAt || new Date().toISOString(),
    readingTime: readingTime(`${description} ${bodyText}`),
    searchText: `${post?.title || ""} ${description} ${bodyText} ${authorName} ${tags.join(
      " "
    )}`.toLowerCase(),
    source: "sanity",
  };
}

export function draftToArticle(draft: Draft): Article {
  const body = draft.body
    .split(/\n{2,}/)
    .map((paragraph, index) => ({
      _key: `${draft.id}-${index}`,
      _type: "block",
      style: "normal",
      children: [{ _type: "span", text: paragraph }],
    }));
  const tags = draft.tags.length ? draft.tags : ["Web Development"];
  return {
    _id: `local-${draft.id}`,
    title: draft.title || "Untitled draft",
    description: draft.description,
    slug: draft.id,
    imageUrl: draft.imageUrl || PLACEHOLDER_IMAGE,
    author: {
      name: draft.authorName || "You",
      slug: "you",
      imageUrl: PLACEHOLDER_AVATAR,
    },
    tags,
    body,
    createdAt: draft.createdAt,
    readingTime: readingTime(draft.body || draft.description),
    searchText: `${draft.title} ${draft.description} ${draft.body} ${tags.join(
      " "
    )}`.toLowerCase(),
    source: "local",
  };
}

export async function fetchArticles(): Promise<Article[]> {
  let sanityArticles: Article[] = [];
  try {
    const posts = await sanityClient.fetch(ARTICLE_QUERY);
    sanityArticles = (posts || []).map(toArticle);
  } catch (error) {
    console.error("Failed to load Sanity articles", error);
  }
  return [...sanityArticles, ...MEDIUM_ARTICLES].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function fetchAuthors(): Promise<
  { name: string; slug: string; imageUrl: string; bio: any[] }[]
> {
  const authors = await sanityClient.fetch(
    `*[_type == "author"]{name, slug, image, bio}`
  );
  return (authors || []).map((author: any) => ({
    name: author?.name || "Unknown author",
    slug: author?.slug?.current || tagSlug(author?.name || ""),
    imageUrl: author?.image
      ? urlFor(author.image).width(200).height(200).url()
      : PLACEHOLDER_AVATAR,
    bio: author?.bio || [],
  }));
}

export function uniqueTags(articles: Article[]): string[] {
  const tags = new Set<string>();
  articles.forEach((article) => article.tags.forEach((tag) => tags.add(tag)));
  return Array.from(tags).sort((a, b) => a.localeCompare(b));
}

export function articleHref(article: Article): string {
  if (article.source === "medium") return article.externalUrl || "#";
  return article.source === "local"
    ? `/draft/${article.slug}`
    : `/post/${article.slug}`;
}

export function isExternalArticle(article: Article): boolean {
  return article.source === "medium";
}

export function articleSearchText(article: Article): string {
  return `${article.title} ${article.description} ${article.author.name} ${article.tags.join(
    " "
  )} ${blockText(article.body)}`.toLowerCase();
}
