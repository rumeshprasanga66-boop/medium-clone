import React from "react";
import Head from "next/head";
import Link from "next/link";
import { GetStaticPaths, GetStaticProps } from "next";
import Header from "../../components/Header";
import { useI18n } from "../../lib/i18n";

const PAGES: Record<string, number> = {
  help: 3,
  status: 1,
  writers: 2,
  blog: 1,
  careers: 1,
  privacy: 2,
  terms: 2,
  about: 1,
  knowable: 1,
};

interface Props {
  slug: string;
}

export default function Info({ slug }: Props) {
  const { t } = useI18n();
  const title = t(`info.${slug}`);
  const sections = Array.from({ length: PAGES[slug] || 0 }, (_, index) => ({
    heading: t(`info.${slug}.s${index + 1}h`),
    body: t(`info.${slug}.s${index + 1}b`),
  }));

  return (
    <div className="min-h-screen bg-white pb-20 font-poppins dark:bg-[#191919]">
      <Head>
        <title>{title} | Mediam.lk</title>
      </Head>
      <Header />
      <article className="wrapper max-w-3xl px-4 pt-[98px] sm:px-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          {title}
        </h1>
        <p className="mt-3 text-lg text-gray-600 dark:text-gray-300">
          {t(`info.${slug}.intro`)}
        </p>
        <div className="mt-10 space-y-8">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                {section.heading}
              </h2>
              <p className="mt-2 leading-7 text-gray-700 dark:text-gray-300">
                {section.body}
              </p>
            </section>
          ))}
        </div>
        <Link href="/">
          <span className="mt-12 inline-block text-sm text-green-600 hover:text-green-700">
            {t("common.backToMedium")}
          </span>
        </Link>
      </article>
    </div>
  );
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: Object.keys(PAGES).map((slug) => ({ params: { slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = String(params?.slug || "");
  if (!(slug in PAGES)) return { notFound: true };
  return { props: { slug } };
};
