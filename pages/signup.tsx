import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { FormEvent, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { auth } from "../components/firebase/firebase-config";
import AuthLayout from "../components/AuthLayout";
import { useI18n } from "../lib/i18n";
import { useAccountCopy } from "../lib/accountCopy";
import { AccountRole, useAccountProfile } from "../lib/account";
import { authErrorKey } from "../lib/authErrors";
import { GoogleDomainNotice } from "../components/GoogleDomainNotice";

export default function SignUpPage() {
  const router = useRouter();
  const { locale } = useI18n();
  const c = useAccountCopy(locale);
  const { saveProfile } = useAccountProfile();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AccountRole>("reader");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const next = typeof router.query.next === "string" ? router.query.next : "/me";

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const displayName = name.trim() || email.split("@")[0];
      await updateProfile(result.user, { displayName });
      saveProfile({ role, displayName, bio: "" });
      router.push(next);
    } catch (err: any) {
      setError(c(authErrorKey(err?.code)));
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true);
    setError("");
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const displayName =
        result.user.displayName || result.user.email?.split("@")[0] || "Mediam.lk reader";
      saveProfile({ role, displayName, bio: "" });
      router.push(next);
    } catch (err: any) {
      setError(c(authErrorKey(err?.code)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Head>
        <title>{c("joinMedium")} | Mediam.lk</title>
      </Head>
      <AuthLayout
        title={c("joinMedium")}
        subtitle={c("signUpSubtitle")}
        footer={
          <div className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
            <p>
              {c("haveAccount")}{" "}
              <Link href={`/signin?next=${encodeURIComponent(next)}`}>
                <span className="font-semibold text-green-700 hover:text-green-800 dark:text-green-400">
                  {c("signIn")}
                </span>
              </Link>
            </p>
            <p className="text-xs leading-5 text-gray-500 dark:text-gray-400">
              {c("terms")}
            </p>
          </div>
        }
      >
        <button
          type="button"
          onClick={google}
          disabled={busy}
          className="flex w-full items-center justify-center gap-3 rounded-full border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-800 transition hover:border-gray-500 disabled:opacity-60 dark:border-gray-600 dark:bg-transparent dark:text-gray-100"
        >
          <FcGoogle className="h-5 w-5" />
          {c("google")}
        </button>
        <GoogleDomainNotice />

        <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wide text-gray-400">
          <span className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
          {c("or")}
          <span className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
        </div>

        <p className="mb-3 text-sm font-medium text-gray-800 dark:text-gray-200">
          {c("chooseRole")}
        </p>
        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          {(
            [
              ["reader", c("reader"), c("readerDesc")],
              ["writer", c("writer"), c("writerDesc")],
            ] as const
          ).map(([value, label, description]) => (
            <button
              key={value}
              type="button"
              onClick={() => setRole(value)}
              className={`rounded-xl border p-4 text-left transition ${
                role === value
                  ? "border-green-700 bg-green-50 dark:border-green-500 dark:bg-green-950/30"
                  : "border-gray-200 hover:border-gray-400 dark:border-gray-700"
              }`}
            >
              <span className="block text-sm font-semibold text-gray-900 dark:text-gray-100">
                {label}
              </span>
              <span className="mt-1 block text-xs leading-5 text-gray-600 dark:text-gray-400">
                {description}
              </span>
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium text-gray-800 dark:text-gray-200">
            {c("fullName")}
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
              className="mt-2 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-green-600 dark:border-gray-600"
            />
          </label>
          <label className="block text-sm font-medium text-gray-800 dark:text-gray-200">
            {c("email")}
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
              className="mt-2 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-green-600 dark:border-gray-600"
            />
          </label>
          <label className="block text-sm font-medium text-gray-800 dark:text-gray-200">
            {c("password")}
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={6}
              required
              className="mt-2 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-green-600 dark:border-gray-600"
            />
          </label>

          {error ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
          >
            {busy ? c("loading") : c("createOne")}
          </button>
        </form>
      </AuthLayout>
    </>
  );
}
