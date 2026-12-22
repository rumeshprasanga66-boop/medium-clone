import React from "react";
import Link from "next/link";
import { useI18n } from "../lib/i18n";

function Hero() {
  const { t } = useI18n();

  return (
    <div className="yellowbackground">
      <div className="wrapper flex items-center justify-between bg-yellow-400 py-10 font-poppins lg:py-0">
        <div className="space-y-5 px-8 sm:px-10">
          <h1 className="max-w-xl font-serif text-4xl leading-tight sm:text-6xl">
            <span className="underline decoration-black decoration-4">
              Medium
            </span>{" "}
            {t("hero.titleRest")}
          </h1>
          <h2 className="max-w-lg text-base sm:text-lg">
            {t("hero.subtitle")}
          </h2>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/write">
              <span className="inline-block cursor-pointer rounded-full bg-gray-900 px-6 py-2.5 text-sm text-white hover:bg-black">
                {t("hero.startWriting")}
              </span>
            </Link>
            <Link href="/search">
              <span className="inline-block cursor-pointer rounded-full border border-gray-900 px-6 py-2.5 text-sm text-gray-900 hover:bg-yellow-300">
                {t("hero.exploreStories")}
              </span>
            </Link>
          </div>
        </div>
        <img
          className="hidden h-64 md:inline-flex lg:h-full"
          src="https://iconape.com/wp-content/png_logo_vector/medium-m.png"
          alt=""
        />
      </div>
    </div>
  );
}

export default Hero;
