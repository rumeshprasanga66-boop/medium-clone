import { useFollows } from "../lib/store";
import { useI18n } from "../lib/i18n";

interface Props {
  slug: string;
  className?: string;
}

export default function FollowButton({ slug, className = "" }: Props) {
  const { isFollowing, toggle } = useFollows();
  const { t } = useI18n();
  const followed = isFollowing(slug);

  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
        followed
          ? "border border-green-600 text-gray-800 hover:border-green-800 dark:text-gray-200"
          : "bg-green-600 text-white hover:bg-green-700"
      } ${className}`}
    >
      {followed ? t("common.following") : t("common.follow")}
    </button>
  );
}
