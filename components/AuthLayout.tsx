import Link from "next/link";
import { ReactNode } from "react";
import { useI18n } from "../lib/i18n";
import { useAccountCopy } from "../lib/accountCopy";

interface Props {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

export default function AuthLayout({ title, subtitle, children, footer }: Props) {
  const { locale } = useI18n();
  const c = useAccountCopy(locale);

  return (
    <div className="min-h-screen bg-[#f7f7f5] font-poppins dark:bg-[#191919]">
      <header className="wrapper flex h-20 items-center justify-between px-4 sm:px-6">
        <Link href="/">
          <img
            src="https://miro.medium.com/max/8978/1*s986xIGqhfsN8U--09_AdA.png"
            alt="Medium"
            className="h-8 cursor-pointer"
          />
        </Link>
        <Link href="/">
          <span className="text-sm text-gray-600 hover:text-black dark:text-gray-300 dark:hover:text-white">
            {c("backHome")}
          </span>
        </Link>
      </header>

      <main className="wrapper grid max-w-5xl gap-8 px-4 pb-16 pt-6 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <section className="hidden overflow-hidden rounded-2xl bg-[#191919] p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-green-400">
              Medium
            </p>
            <h1 className="mt-8 max-w-sm text-4xl font-semibold leading-tight">
              Every idea needs a medium.
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-6 text-gray-300">
              Read writers who challenge you, follow the topics you care about,
              and publish work that finds its audience.
            </p>
          </div>
          <div className="mt-16 border-t border-white/15 pt-6 text-xs text-gray-400">
            <p>“The role of a writer is not to say what we can all say, but what we are unable to say.”</p>
            <p className="mt-3">— Anaïs Nin</p>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10 dark:border-gray-700 dark:bg-[#242424]">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
            {subtitle}
          </p>
          <div className="mt-8">{children}</div>
          {footer ? <div className="mt-8">{footer}</div> : null}
        </section>
      </main>
    </div>
  );
}
