import { useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";
import { useAccountCopy } from "../lib/accountCopy";
import {
  FIREBASE_AUTH_SETTINGS_URL,
  isCurrentDomainAuthorized,
} from "../lib/authErrors";

export function GoogleDomainNotice() {
  const { locale } = useI18n();
  const c = useAccountCopy(locale);
  const [host, setHost] = useState("");
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setHost(window.location.hostname);
    let active = true;
    isCurrentDomainAuthorized().then((result) => {
      if (active) setAuthorized(result);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!host || authorized !== false) return null;

  async function copyHost() {
    try {
      await navigator.clipboard.writeText(host);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access can be blocked; the domain is still visible to copy manually.
    }
  }

  return (
    <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-left text-xs leading-5 text-amber-950 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-100">
      <p className="font-semibold">{c("googleDomainBlocked")}</p>
      <p className="mt-1">{c("googleDomainFix")}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <code className="rounded bg-white px-2 py-1 text-[11px] text-gray-900 dark:bg-black/40 dark:text-gray-100">
          {host}
        </code>
        <button
          type="button"
          onClick={copyHost}
          className="rounded-full border border-amber-400 px-2 py-1 font-medium hover:bg-amber-100 dark:border-amber-600 dark:hover:bg-amber-900/40"
        >
          {copied ? c("copied") : c("copyDomain")}
        </button>
        <a
          href={FIREBASE_AUTH_SETTINGS_URL}
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2"
        >
          {c("openFirebaseSettings")}
        </a>
      </div>
    </div>
  );
}
