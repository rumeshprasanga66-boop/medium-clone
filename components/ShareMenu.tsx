import { useEffect, useRef, useState } from "react";
import { FiShare2 } from "react-icons/fi";
import { BsTwitter, BsLinkedin, BsFacebook } from "react-icons/bs";
import { IoCopy, IoMailOutline } from "react-icons/io5";
import { useI18n } from "../lib/i18n";

interface Props {
  title: string;
  url?: string;
}

export default function ShareMenu({ title, url }: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState(url || "");
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && !url) {
      setShareUrl(window.location.href);
    }
  }, [url]);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const input = document.createElement("input");
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
        setOpen(false);
      } catch {
        return;
      }
    }
  }

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        type="button"
        aria-label={t("share.aria")}
        onClick={() => setOpen((value) => !value)}
        className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
      >
        <FiShare2 className="h-5 w-5" />
      </button>

      {open && (
        <div className="absolute right-0 top-8 z-50 w-56 rounded-lg border border-gray-200 bg-white p-2 shadow-xl dark:border-gray-700 dark:bg-[#242424]">
          <a
            href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <BsTwitter className="h-4 w-4" /> {t("share.x")}
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <BsLinkedin className="h-4 w-4" /> {t("share.linkedin")}
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <BsFacebook className="h-4 w-4" /> {t("share.facebook")}
          </a>
          <a
            href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}
            className="flex items-center gap-3 rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <IoMailOutline className="h-4 w-4" /> {t("share.email")}
          </a>
          <button
            type="button"
            onClick={copyLink}
            className="flex w-full items-center gap-3 rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <IoCopy className="h-4 w-4" /> {copied ? t("share.copied") : t("share.copy")}
          </button>
          {typeof navigator !== "undefined" && "share" in navigator && (
            <button
              type="button"
              onClick={nativeShare}
              className="flex w-full items-center gap-3 rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <FiShare2 className="h-4 w-4" /> {t("share.more")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
