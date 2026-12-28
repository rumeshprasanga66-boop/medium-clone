import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { FiCheck } from "react-icons/fi";
import Header from "../components/Header";
import { useAppContext } from "../components/context";
import { useI18n } from "../lib/i18n";
import { useAccountCopy } from "../lib/accountCopy";
import {
  BillingInterval,
  MEMBERSHIP_PRICES,
  MembershipPlan,
  useMembership,
} from "../lib/account";
import { formatDate } from "../lib/posts";

const BENEFITS = ["benefit1", "benefit2", "benefit3", "benefit4", "benefit5", "benefit6"];

export default function MembershipPage() {
  const router = useRouter();
  const { locale } = useI18n();
  const c = useAccountCopy(locale);
  const { user } = useAppContext();
  const { membership, subscribe, cancel } = useMembership();
  const [interval, setInterval] = useState<BillingInterval>(
    membership.interval === "annual" ? "annual" : "monthly"
  );
  const [notice, setNotice] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);

  const plans: { key: MembershipPlan; name: string; description: string; perks: string }[] = [
    {
      key: "member",
      name: c("memberPlan"),
      description: c("memberDesc"),
      perks: c("memberPerks"),
    },
    {
      key: "friend",
      name: c("friendPlan"),
      description: c("friendDesc"),
      perks: c("friendPerks"),
    },
  ];

  function choose(plan: MembershipPlan) {
    if (!user?.email) {
      router.push(`/signup?next=${encodeURIComponent("/membership")}`);
      return;
    }
    subscribe(plan, interval);
    setNotice(c("subscribeSuccess"));
  }

  function cancelPlan() {
    cancel();
    setConfirmCancel(false);
    setNotice(c("cancelSuccess"));
  }

  return (
    <div className="min-h-screen bg-[#f7f7f5] pb-20 font-poppins dark:bg-[#191919]">
      <Head>
        <title>{c("membership")} | Mediam.lk</title>
      </Head>
      <Header />

      <main className="wrapper max-w-5xl px-4 pt-[110px] sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-green-700 dark:text-green-400">
            {c("membership")}
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight text-gray-900 sm:text-5xl dark:text-gray-100">
            {c("membershipTitle")}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-gray-600 dark:text-gray-300">
            {c("membershipSubtitle")}
          </p>
        </div>

        <div className="mt-10 flex justify-center">
          <div className="inline-flex rounded-full border border-gray-300 bg-white p-1 dark:border-gray-700 dark:bg-[#242424]">
            {(["monthly", "annual"] as BillingInterval[]).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setInterval(value)}
                className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                  interval === value
                    ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900"
                    : "text-gray-600 hover:text-gray-900 dark:text-gray-300"
                }`}
              >
                {c(value)}
                {value === "annual" ? (
                  <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-800 dark:bg-green-950 dark:text-green-300">
                    {c("savePercent")}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </div>

        {notice ? (
          <p className="mx-auto mt-6 max-w-2xl rounded-xl bg-green-50 px-4 py-3 text-center text-sm text-green-800 dark:bg-green-950/40 dark:text-green-300">
            {notice}
          </p>
        ) : null}

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {plans.map((plan) => {
            const price = MEMBERSHIP_PRICES[plan.key][interval];
            const active = membership.plan === plan.key;
            const activeOther = membership.plan !== "free" && !active;
            return (
              <section
                key={plan.key}
                className={`rounded-2xl border bg-white p-7 shadow-sm dark:bg-[#242424] ${
                  plan.key === "friend"
                    ? "border-green-700 dark:border-green-500"
                    : "border-gray-200 dark:border-gray-700"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                      {plan.name}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                      {plan.description}
                    </p>
                  </div>
                  {plan.key === "friend" ? (
                    <span className="rounded-full bg-green-100 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-green-800 dark:bg-green-950 dark:text-green-300">
                      {c("friendBadge")}
                    </span>
                  ) : null}
                </div>

                <div className="mt-6 flex items-end gap-2">
                  <span className="text-4xl font-semibold text-gray-900 dark:text-gray-100">
                    ${price}
                  </span>
                  <span className="pb-1 text-sm text-gray-500 dark:text-gray-400">
                    {interval === "annual" ? c("perYear") : c("perMonth")}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {interval === "annual" ? c("billedAnnually") : c("billedMonthly")}
                </p>

                <p className="mt-6 text-sm font-medium text-gray-900 dark:text-gray-100">
                  {plan.perks}
                </p>

                <ul className="mt-4 space-y-3">
                  {BENEFITS.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300"
                    >
                      <FiCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-700 dark:text-green-400" />
                      {c(benefit)}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => choose(plan.key)}
                  disabled={active}
                  className={`mt-7 w-full rounded-full px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "cursor-default bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                      : "bg-green-700 text-white hover:bg-green-800"
                  }`}
                >
                  {active
                    ? c("currentPlan")
                    : !user?.email
                    ? c("signInToJoin")
                    : activeOther
                    ? plan.key === "friend"
                      ? c("upgradeToFriend")
                      : c("downgradeToMember")
                    : c("choosePlan")}
                </button>
              </section>
            );
          })}
        </div>

        <p className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">
          {c("membershipNote")}
        </p>

        {membership.plan !== "free" ? (
          <section className="mt-12 rounded-2xl border border-gray-200 bg-white p-7 dark:border-gray-700 dark:bg-[#242424]">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {c("manageMembership")}
                </h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  {c("billing")}: {c(membership.plan)} ·{" "}
                  {membership.renewsAt
                    ? `${c("renews")} ${formatDate(membership.renewsAt, locale)}`
                    : ""}
                </p>
              </div>
              {confirmCancel ? (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={cancelPlan}
                    className="rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                  >
                    {c("confirmCancel")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmCancel(false)}
                    className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 dark:border-gray-600 dark:text-gray-200"
                  >
                    {c("keepPlan")}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmCancel(true)}
                  className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:border-gray-500 dark:border-gray-600 dark:text-gray-200"
                >
                  {c("cancelMembership")}
                </button>
              )}
            </div>
            {confirmCancel ? (
              <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                {c("cancelConfirm")}
              </p>
            ) : null}
          </section>
        ) : null}

        <div className="mt-10 text-center">
          <Link href="/me">
            <span className="text-sm font-medium text-green-700 hover:text-green-800 dark:text-green-400">
              {c("dashboard")}
            </span>
          </Link>
        </div>
      </main>
    </div>
  );
}
