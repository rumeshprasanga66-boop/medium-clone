import { useI18n } from "../lib/i18n";

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface Props {
  items: TocItem[];
}

export default function TableOfContents({ items }: Props) {
  const { t } = useI18n();
  if (!items.length) return null;

  return (
    <nav className="my-8 rounded-lg border border-gray-200 bg-gray-50 p-5 dark:border-gray-800 dark:bg-[#1f1f1f]">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {t("toc.title")}
      </h2>
      <ol className="mt-3 space-y-2 text-sm">
        {items.map((item) => (
          <li
            key={item.id}
            className={item.level > 1 ? "ml-4 text-gray-600 dark:text-gray-400" : ""}
          >
            <a
              href={`#${item.id}`}
              className="hover:text-green-700 hover:underline dark:hover:text-green-400"
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
