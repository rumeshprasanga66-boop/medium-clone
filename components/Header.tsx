import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { VscClose } from "react-icons/vsc";
import { FcGoogle } from "react-icons/fc";
import { useAppContext } from "../components/context";
import { BsChevronLeft } from "react-icons/bs";
import { BiErrorAlt } from "react-icons/bi";
import { IoMailOutline } from "react-icons/io5";
import {
  FiBookmark,
  FiEdit3,
  FiHome,
  FiMoon,
  FiSearch,
  FiSun,
  FiUser,
} from "react-icons/fi";
import { useBookmarks, useTheme } from "../lib/store";
import { LOCALES, useI18n } from "../lib/i18n";
import { useAccountCopy } from "../lib/accountCopy";
import { useAccountProfile } from "../lib/account";
import { authErrorKey } from "../lib/authErrors";
import { GoogleDomainNotice } from "./GoogleDomainNotice";

export function Header() {
  const [signup, setsignup] = useState(false);
  const router = useRouter();
  const { theme, toggle: toggleTheme } = useTheme();
  const { count: savedCount } = useBookmarks();
  const { t, locale, setLocale } = useI18n();
  const c = useAccountCopy(locale);
  const { profile } = useAccountProfile();
  const [searchTerm, setSearchTerm] = useState("");
  const {
    user,
    signInWithGoogle,
    signUpWithGoogle,
    googleAuthErrorCode,
    logout,
    setfullname,
    fullname,
    // sign in & sign up
    handlesubmit,
    login,
    registeremail,
    setregisteremail,
    registerpassword,
    setregisterpassword,
    messageerr,
    setmessageerr,
    messageerr1,
    setmessageerr1,
    messageerr2,
    setmessageerr2,
    loginemail,
    setloginemail,
    loginpassword,
    setloginpassword,
    successlogin,
    setsuccesslogin,
    // sign in & sign up
  } = useAppContext();
  const [sign, setsign] = useState(0);
  const [usersetting, setusersetting] = useState(false);

  const displayName = user && user.displayName;
  const googleErrorBlock = googleAuthErrorCode ? (
    <div className="mx-auto mt-2 max-w-[22rem] text-left">
      <div className="flex items-start gap-2">
        <BiErrorAlt className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
        <p className="text-sm text-red-600 dark:text-red-400">
          {c(authErrorKey(googleAuthErrorCode))}
        </p>
      </div>
      {googleAuthErrorCode === "auth/unauthorized-domain" && (
        <GoogleDomainNotice />
      )}
    </div>
  ) : null;

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    const term = searchTerm.trim();
    router.push(term ? `/search?q=${encodeURIComponent(term)}` : "/search");
  }

  return (
    <div className="fixed inset-x-0 top-0 z-10 border-b border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-[#191919]">
      <header className="wrapper flex h-[74px] items-center justify-between px-4 font-poppins sm:px-6">
        <div className="flex items-center gap-7">
          <Link passHref href="/">
            <img
              src="https://miro.medium.com/max/8978/1*s986xIGqhfsN8U--09_AdA.png"
              alt="Medium"
              className="hidden h-9 cursor-pointer sm:block"
            />
          </Link>
          <Link passHref href="/">
            <img
              src="https://cdn3.iconfinder.com/data/icons/social-media-black-white-2/1151/Medium_logo_-_black-512.png"
              alt="Medium"
              className="h-11 cursor-pointer sm:hidden"
            />
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-gray-600 md:flex dark:text-gray-300">
            <Link href="/">
              <span className="hover:text-black dark:hover:text-white">{t("nav.home")}</span>
            </Link>
            <Link href="/following">
              <span className="hover:text-black dark:hover:text-white">
                {t("nav.following")}
              </span>
            </Link>
            <Link href="/reading-list">
              <span className="hover:text-black dark:hover:text-white">
                {t("nav.readingList")}
              </span>
            </Link>
            <Link href="/write">
              <span className="hover:text-black dark:hover:text-white">{t("nav.write")}</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 text-green-600 sm:gap-4">
          <form
            onSubmit={submitSearch}
            className="hidden items-center gap-2 rounded-full bg-gray-100 px-3 py-2 lg:flex dark:bg-gray-800"
          >
            <FiSearch className="h-4 w-4 text-gray-500" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder={t("nav.searchPlaceholder")}
              aria-label={t("nav.searchPlaceholder")}
              className="w-36 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-500 xl:w-52 dark:text-gray-100"
            />
          </form>
          <Link href="/search">
            <span className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100 lg:hidden dark:hover:bg-gray-800">
              <FiSearch className="h-5 w-5" />
            </span>
          </Link>
          <select
            value={locale}
            onChange={(event) => setLocale(event.target.value as typeof locale)}
            aria-label={t("nav.language")}
            className="h-9 cursor-pointer rounded-full border border-gray-200 bg-transparent px-2 text-xs text-gray-700 outline-none hover:border-gray-400 dark:border-gray-700 dark:text-gray-200"
          >
            {LOCALES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t("nav.toggleTheme")}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            {theme === "dark" ? (
              <FiSun className="h-5 w-5" />
            ) : (
              <FiMoon className="h-5 w-5" />
            )}
          </button>
          {user && (
            <div className="relative">
              <button
                type="button"
                aria-label={t("nav.accountMenu")}
                onClick={() => setusersetting(!usersetting)}
                className="h-9 w-9 cursor-pointer rounded-full"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    className="h-9 w-9 rounded-full object-cover"
                    alt=""
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-600 text-sm text-white">
                    {displayName?.slice(0, 2)?.toUpperCase() || "ME"}
                  </span>
                )}
              </button>
              <div
                onClick={() => setusersetting(false)}
                className={usersetting ? "fixed inset-0 z-30" : ""}
              ></div>
              <div
                className={`${
                  usersetting
                    ? "absolute right-0 top-12 z-50 w-64 rounded-lg border border-gray-200 bg-white p-4 opacity-100 shadow-xl transition-opacity duration-200 dark:border-gray-700 dark:bg-[#242424]"
                    : "pointer-events-none absolute right-0 top-12 z-50 w-64 rounded-lg border border-gray-200 bg-white p-4 opacity-0 shadow-xl transition-opacity duration-200 dark:border-gray-700 dark:bg-[#242424]"
                }`}
              >
                <div className="flex items-center gap-3">
                  {user?.photoURL ? (
                    <img
                      className="h-10 w-10 rounded-full object-cover"
                      src={user.photoURL}
                      alt=""
                    />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 text-sm text-white">
                      {displayName?.slice(0, 2)?.toUpperCase() || "ME"}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium capitalize text-gray-900 dark:text-gray-100">
                      {displayName || t("common.reader")}
                    </p>
                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                      @{user.email?.split("@")[0]}
                    </p>
                  </div>
                </div>
                <div className="my-3 border-b border-gray-200 dark:border-gray-700" />
                <Link href="/me">
                  <span
                    onClick={() => setusersetting(false)}
                    className="block rounded px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    {profile.role === "writer" ? c("dashboard") : c("account")}
                  </span>
                </Link>
                <Link href="/membership">
                  <span
                    onClick={() => setusersetting(false)}
                    className="block rounded px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    {c("membership")}
                  </span>
                </Link>
                <Link href="/profile">
                  <span
                    onClick={() => setusersetting(false)}
                    className="block rounded px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    {t("nav.profile")}
                  </span>
                </Link>
                <Link href="/reading-list">
                  <span
                    onClick={() => setusersetting(false)}
                    className="block rounded px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    {t("nav.readingList")} ({savedCount})
                  </span>
                </Link>
                <Link href="/notifications">
                  <span
                    onClick={() => setusersetting(false)}
                    className="block rounded px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    {t("nav.notifications")}
                  </span>
                </Link>
                <Link href="/following">
                  <span
                    onClick={() => setusersetting(false)}
                    className="block rounded px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    {t("nav.following")}
                  </span>
                </Link>
                <Link href="/write">
                  <span
                    onClick={() => setusersetting(false)}
                    className="block rounded px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    {t("nav.writeStory")}
                  </span>
                </Link>
                <div className="my-3 border-b border-gray-200 dark:border-gray-700" />
                <button
                  type="button"
                  onClick={logout}
                  className="block w-full rounded px-2 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  {t("nav.signOut")}
                </button>
              </div>
            </div>
          )}

          {!user && (
            <div className="flex items-center gap-3 sm:gap-5">
              <Link href="/signin">
                <span className="text-sm text-green-600 hover:text-green-700">
                  {t("nav.signIn")}
                </span>
              </Link>
              <Link href="/signup">
                <span className="rounded-full border border-green-600 px-4 py-1.5 text-sm text-green-600 duration-200 hover:bg-green-600 hover:text-white">
                  {t("nav.getStarted")}
                </span>
              </Link>
            </div>
          )}
        </div>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-gray-200 bg-white py-2 sm:hidden dark:border-gray-800 dark:bg-[#191919]">
        <Link href="/">
          <span className="flex flex-col items-center gap-1 text-[10px] text-gray-600 dark:text-gray-300">
            <FiHome className="h-5 w-5" /> {t("nav.home")}
          </span>
        </Link>
        <Link href="/search">
          <span className="flex flex-col items-center gap-1 text-[10px] text-gray-600 dark:text-gray-300">
            <FiSearch className="h-5 w-5" /> {t("nav.search")}
          </span>
        </Link>
        <Link href="/write">
          <span className="flex flex-col items-center gap-1 text-[10px] text-gray-600 dark:text-gray-300">
            <FiEdit3 className="h-5 w-5" /> {t("nav.write")}
          </span>
        </Link>
        <Link href="/reading-list">
          <span className="flex flex-col items-center gap-1 text-[10px] text-gray-600 dark:text-gray-300">
            <FiBookmark className="h-5 w-5" /> {t("nav.readingList")}
          </span>
        </Link>
        {user ? (
          <Link href="/following">
            <span className="flex flex-col items-center gap-1 text-[10px] text-gray-600 dark:text-gray-300">
              <FiUser className="h-5 w-5" /> {t("nav.following")}
            </span>
          </Link>
        ) : (
          <Link href="/signin">
            <span className="flex flex-col items-center gap-1 text-[10px] text-gray-600 dark:text-gray-300">
              <FiUser className="h-5 w-5" /> {t("nav.signIn")}
            </span>
          </Link>
        )}
      </nav>
      {/* SIGN UP */}
      {(() => {
        if (sign === 0) {
          return (
            <div className="text-center">
              <div
                onClick={() => {
                  setsignup(false);
                  setsign(0);
                }}
                className={`${
                  signup
                    ? "fixed inset-0 bg-gray-100   backdrop-blur-md duration-500  bg-opacity-60 ease-in-out transition-all  overflow-y-hidden flex justify-center items-center "
                    : "fixed inset-0 backdrop-blur-0 pointer-events-none duration-500  bg-opacity-0  ease-in-out transition-all overflow-y-hidden   "
                }`}
              />
              <div
                className={`${
                  signup
                    ? "scale-100  z-[100] md:z-10 ease-in-out duration-500 min-h-full md:min-h-[600px] w-full md:w-auto md:h-auto md:m-auto  rounded-lg fixed -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2 bg-white shadow-xl"
                    : "scale-0  ease-in-out duration-500 h-[600px] w-[500px]   rounded-lg fixed -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2 bg-white shadow-xl"
                }`}
              >
                {signup && (
                  <div className="w-full  md:mx-[20rem] my-[10rem]">
                    <div
                      className="p-4  cursor-pointer  z-50  absolute top-0 pt-10 pr-10 right-0"
                      onClick={() => setsignup(false)}
                    >
                      <VscClose className="h-8 w-8  text-gray-400 hover:text-gray-700 duration-100 text-2xl cursor-pointer" />
                    </div>
                    <div className="px-10  md:-translate-0 absolute w-full m-auto -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2">
                      <div className="">
                        <div className="capitalize flex-col font-poppins text-2xl  flex justify-center my-10">
                          <h1 className="py-10">{t("auth.join")}</h1>
                          <h2 className="text-sm max-w-[24rem] m-auto">
                            {t("auth.joinBody")}
                          </h2>
                        </div>
                        <div>
                          <div
                            onClick={signUpWithGoogle}
                            className="flex w-fit m-auto  items-center justify-center space-x-4 border-[1px] mb-[13px] px-4 py-2 cursor-pointer  border-gray-600 hover:border-gray-900 rounded-full font-poppins text-sm text-gray-800"
                          >
                            <FcGoogle className="h-[19px] w-[19px]" />
                            <h2>{t("auth.signUpGoogle")}</h2>
                          </div>
                          {googleErrorBlock}
                          <div
                            onClick={() => {
                              setsign(2);
                            }}
                            className="flex w-fit m-auto  items-center justify-center space-x-4 border-[1px] mb-10 px-[21px] py-2 cursor-pointer  border-gray-600 hover:border-gray-900 rounded-full font-poppins text-sm text-gray-800"
                          >
                            <IoMailOutline className="h-[19px] w-[19px] text-black" />
                            <h2>{t("auth.signUpEmail")}</h2>
                          </div>
                        </div>
                        <div className="font-poppins mb-16 text-sm flex justify-center">
                          {t("auth.haveAccount")} {"  "}
                          <span
                            onClick={() => setsign(1)}
                            className="text-green-600 cursor-pointer font-bold ml-2"
                          >
                            {" "}
                            {t("nav.signIn")}
                          </span>
                        </div>
                        <div className="font-poppins  mb-20   text-center text-gray-600 text-xs flex justify-center items-center">
                          <h2>
                            {t("auth.termsSignUp")}
                          </h2>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        } else if (sign === 1) {
          return (
            <div className="text-center ">
              <div
                onClick={() => {
                  setsignup(false);
                  setsign(0);
                }}
                className={`${
                  signup
                    ? "fixed inset-0 bg-gray-100  backdrop-blur-md duration-500  bg-opacity-60 ease-in-out transition-all  overflow-y-hidden flex justify-center items-center "
                    : "fixed inset-0 backdrop-blur-0 pointer-events-none duration-500  bg-opacity-0  ease-in-out transition-all overflow-y-hidden   "
                }`}
              />
              <div
                className={`${
                  signup
                    ? "scale-100 z-[100] md:z-10  ease-in-out duration-500 min-h-full md:min-h-[600px] w-full md:w-auto md:h-auto md:m-auto   rounded-lg fixed -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2 bg-white shadow-xl"
                    : "scale-0  ease-in-out duration-500 h-[600px] w-[500px]   rounded-lg fixed -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2 bg-white shadow-xl"
                }`}
              >
                {signup && (
                  <div className="w-full md:px-[20rem] py-[10rem]">
                    <div
                      className="p-4 z-50 cursor-pointer absolute top-0 pt-10 pr-10 right-0"
                      onClick={() => setsignup(false)}
                    >
                      <VscClose className="h-8 w-8 text-gray-400 hover:text-gray-700 duration-100 text-2xl cursor-pointer" />
                    </div>
                    <div className="px-10  md:-translate-0 absolute w-full m-auto -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2">
                      <div className="">
                        <div className="capitalize  font-poppins text-2xl  flex justify-center py-10">
                          <h1>{t("auth.welcomeBack")}</h1>
                        </div>
                        <div>
                          <div
                            onClick={signInWithGoogle}
                            className="flex w-fit m-auto  items-center justify-center space-x-4 border-[1px] mb-[13px] px-4 py-2 cursor-pointer  border-gray-600 hover:border-gray-900 rounded-full font-poppins text-sm text-gray-800"
                          >
                            <FcGoogle />
                            <h2>{t("auth.signInGoogle")}</h2>
                          </div>
                          {googleErrorBlock}
                          <div
                            onClick={() => {
                              setsign(3);
                            }}
                            className="flex w-fit m-auto  items-center justify-center space-x-4 border-[1px] mb-10 px-[21px] py-2 cursor-pointer  border-gray-600 hover:border-gray-900 rounded-full font-poppins text-sm text-gray-800"
                          >
                            <IoMailOutline className="h-[19px] w-[19px] text-black" />
                            <h2>{t("auth.signInEmail")}</h2>
                          </div>
                        </div>
                        <div className="font-poppins mb-16 text-sm flex justify-center">
                          {t("auth.noAccount")}
                          <span
                            onClick={() => setsign(0)}
                            className="text-green-600 cursor-pointer font-bold ml-2"
                          >
                            {" "}
                            {t("auth.createOne")}
                          </span>
                        </div>
                        <div className="font-poppins  mb-20   text-center text-gray-600 text-xs flex justify-center items-center">
                          <h2>
                            {t("auth.termsSignIn")}
                          </h2>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        } else if (sign === 2) {
          return (
            <div className="text-center ">
              <div
                onClick={() => {
                  setsignup(false);
                  setsign(0);
                }}
                className={`${
                  signup
                    ? "fixed inset-0 bg-gray-100  backdrop-blur-md duration-500  bg-opacity-60 ease-in-out transition-all  overflow-y-hidden flex justify-center items-center "
                    : "fixed inset-0 backdrop-blur-0 pointer-events-none duration-500  bg-opacity-0  ease-in-out transition-all overflow-y-hidden   "
                }`}
              />
              <div
                className={`${
                  signup
                    ? "scale-100 z-[100] md:z-10  ease-in-out duration-500 min-h-full md:min-h-[600px] w-full md:w-auto md:h-auto md:m-auto   rounded-lg fixed -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2 bg-white shadow-xl"
                    : "scale-0  ease-in-out duration-500 h-[600px] w-[500px]   rounded-lg fixed -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2 bg-white shadow-xl"
                }`}
              >
                {signup && (
                  <div className="w-full md:px-[20rem] py-[10rem]">
                    <div
                      className="p-4 cursor-pointer absolute top-0 pt-10 pr-10 right-0"
                      onClick={() => setsignup(false)}
                    >
                      <VscClose className="h-8 w-8 text-gray-400 hover:text-gray-700 duration-100 text-2xl cursor-pointer" />
                    </div>
                    <div className="px-10  md:-translate-0 absolute w-full m-auto -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2">
                      <div className="">
                        <div className="capitalize flex flex-col  font-poppins text-2xl  space-y-2 justify-center py-10">
                          <h1>{t("auth.signUpEmailTitle")}</h1>
                          <h2 className="capitalize  font-poppins text-sm  ">
                            {t("auth.signUpEmailBody")}
                          </h2>
                        </div>
                        <form
                          onSubmit={handlesubmit}
                          className="flex flex-col w-[90%] sm:w-[60%]  mb-10 mt-6 m-auto "
                        >
                          <label
                            className="text-gray-900 text-sm"
                            htmlFor="email"
                          >
                            {t("auth.yourEmail")}
                          </label>
                          <input
                            id="email"
                            name="email"
                            onChange={(e) => {
                              setregisteremail(e.target.value);
                            }}
                            className="w-full md:w-[80%] m-auto text-center focus:none outline-none border-b-[0.2px] py-[4px] border-gray-900/50 hover:border-gray-700 duration-100 focus:border-black"
                            type="text"
                            required
                            max={20}
                          />
                          <label
                            className="text-gray-900 text-sm mt-4"
                            htmlFor="password"
                          >
                            {t("auth.yourPassword")}
                          </label>
                          <input
                            onChange={(e) => {
                              setregisterpassword(e.target.value);
                            }}
                            name="password"
                            id="password"
                            type="password"
                            className="w-full my-2 md:w-[80%] m-auto text-center focus:none outline-none border-b-[0.2px] py-[4px] border-gray-900/50 hover:border-gray-700 duration-100 focus:border-black"
                            required
                            max={20}
                          />
                          <input
                            className="px-8 mt-4 w-[70%] m-auto py-2 bg-gray-900 cursor-pointer hover:bg-black duration-100 rounded-full text-white"
                            type="submit"
                            value={successlogin ? t("auth.success") : t("auth.continue")}
                          />
                          {messageerr && (
                            <div className="mt-4 flex justify-start space-x-[8px] items-center">
                              <BiErrorAlt className="text-red-500 h-6" />
                              <h2 className="text-red-500">
                                {t("auth.invalidCreds")}
                              </h2>
                            </div>
                          )}
                          {messageerr1 && (
                            <div className="mt-4 flex justify-start space-x-[8px] items-center">
                              <BiErrorAlt className="text-red-500 h-6" />
                              <h2 className="text-red-500">
                                {t("auth.emailInUse")}
                              </h2>
                            </div>
                          )}
                          {messageerr2 && (
                            <div className="mt-4 flex justify-start space-x-[8px] items-center">
                              <BiErrorAlt className="text-red-500 h-6" />
                              <h2 className="text-red-500">{t("auth.weakPassword")}</h2>
                            </div>
                          )}
                        </form>

                        <div
                          onClick={() => setsign(0)}
                          className="font-poppins items-center  mb-16 text-sm flex justify-center"
                        >
                          <BsChevronLeft className="text-green-600 h-4 w-4" />
                          <span className="text-green-600 cursor-pointer  ml-2">
                            {" "}
                            {t("auth.allSignUpOptions")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        } else if (sign === 3) {
          return (
            <div className="text-center ">
              <div
                onClick={() => {
                  setsignup(false);
                  setsign(0);
                }}
                className={`${
                  signup
                    ? "fixed inset-0 bg-gray-100  backdrop-blur-md duration-500  bg-opacity-60 ease-in-out transition-all  overflow-y-hidden flex justify-center items-center "
                    : "fixed inset-0 backdrop-blur-0 pointer-events-none duration-500  bg-opacity-0  ease-in-out transition-all overflow-y-hidden   "
                }`}
              />
              <div
                className={`${
                  signup
                    ? "scale-100 z-[100] md:z-10  ease-in-out duration-500 min-h-full md:min-h-[600px] w-full md:w-auto md:h-auto md:m-auto   rounded-lg fixed -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2 bg-white shadow-xl"
                    : "scale-0  ease-in-out duration-500 h-[600px] w-[500px]   rounded-lg fixed -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2 bg-white shadow-xl"
                }`}
              >
                {signup && (
                  <div className="w-full md:px-[20rem] py-[10rem]">
                    <div
                      className="p-4 cursor-pointer absolute z-50 top-0 pt-10 pr-10 right-0"
                      onClick={() => setsignup(false)}
                    >
                      <VscClose className="h-8 w-8 text-gray-400 hover:text-gray-700 duration-100 text-2xl cursor-pointer" />
                    </div>
                    <div className="px-10 mt-6   md:-translate-0 absolute w-full m-auto -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2">
                      <div className="">
                        <div className="capitalize flex flex-col  font-poppins text-2xl  space-y-2 justify-center py-10">
                          <h1>{t("auth.signInEmailTitle")}</h1>
                          <h2 className="capitalize px-12 font-poppins text-sm  ">
                            {t("auth.signInEmailBody")}
                          </h2>
                        </div>
                        <form
                          onSubmit={login}
                          className="flex flex-col w-[90%] sm:w-[60%]  mb-10 mt-2 m-auto "
                        >
                          <label
                            className="text-gray-900 text-sm"
                            htmlFor="email"
                          >
                            {t("auth.yourEmail")}
                          </label>
                          <input
                            id="email"
                            name="email"
                            onChange={(e) => {
                              setloginemail(e.target.value);
                            }}
                            className="w-full md:w-[80%] m-auto text-center focus:none outline-none border-b-[0.2px] py-[4px] border-gray-900/50 hover:border-gray-700 duration-100 focus:border-black"
                            type="text"
                            required
                            max={20}
                          />
                          <label
                            className="text-gray-900 text-sm mt-4"
                            htmlFor="password"
                          >
                            {t("auth.yourPassword")}
                          </label>
                          <input
                            onChange={(e) => {
                              setloginpassword(e.target.value);
                            }}
                            name="password"
                            id="password"
                            type="password"
                            className="w-full my-2 md:w-[80%] m-auto text-center focus:none outline-none border-b-[0.2px] py-[4px] border-gray-900/50 hover:border-gray-700 duration-100 focus:border-black"
                            required
                            max={20}
                          />
                          <input
                            className="px-8 mt-8 w-[70%] m-auto py-2 bg-gray-900 cursor-pointer hover:bg-black duration-100 rounded-full text-white"
                            type="submit"
                            value={t("auth.continue")}
                          />
                          {messageerr && (
                            <div className="mt-4 flex justify-start space-x-[8px] items-center">
                              <BiErrorAlt className="text-red-500 h-6" />
                              <h2 className="text-red-500">
                                {t("auth.invalidCreds")}
                              </h2>
                            </div>
                          )}
                          {messageerr1 && (
                            <div className="mt-4 flex justify-start space-x-[8px] items-center">
                              <BiErrorAlt className="text-red-500 h-6" />
                              <h2 className="text-red-500">
                                {t("auth.emailInUse")}
                              </h2>
                            </div>
                          )}
                          {messageerr2 && (
                            <div className="mt-4 flex justify-start space-x-[8px] items-center">
                              <BiErrorAlt className="text-red-500 h-6" />
                              <h2 className="text-red-500">{t("auth.weakPassword")}</h2>
                            </div>
                          )}
                        </form>

                        <div
                          onClick={() => setsign(0)}
                          className="font-poppins items-center  mb-16 text-sm flex justify-center"
                        >
                          <BsChevronLeft className="text-green-600 h-4 w-4" />
                          <span className="text-green-600 cursor-pointer  ml-2">
                            {" "}
                            {t("auth.allSignUpOptions")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        }
      })()}
      {/* SIGN UP */}
    </div>
  );
}

export default Header;
