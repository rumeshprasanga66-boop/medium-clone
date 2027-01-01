# Medium clone

Next.js 12 (pages router) + TypeScript + Tailwind + Sanity + Firebase Auth.

## Commands

- Dev server: `npm run dev` (this workspace runs it on port 12000 with `-H 0.0.0.0`)
- Type check: `npx tsc --noEmit`
- Lint: `npx next lint` (warnings only)

## Structure

- `lib/posts.ts` — `Article` / `Draft` types, Sanity fetch, article helpers.
- `lib/store.ts` — local-storage hooks: `useDrafts`, `useBookmarks`, `useFollows`, `useClaps`, `useAllArticles`, `useStoredState`.
- `components/context.tsx` — Firebase auth context via `useAppContext()`.
- `components/firebase/firebase-config.js` — Firebase project config (note `.js`).
- `pages/post/[slug].tsx` — Sanity story page; includes responses panel, claps, bookmarks, follows, left rail and footer.
- `pages/write.tsx` — local editor. `?id=<draftId>` edits an existing draft.
- `pages/draft/[id].tsx` — preview/published view for local drafts.
- `pages/info/[slug].tsx` — static Help/About/Privacy/Terms/etc. pages linked from the story footer.
- `pages/notifications.tsx`, `pages/profile.tsx` — activity feed and local profile dashboard.

## Local storage keys

`medium.drafts`, `medium.bookmarks`, `medium.follows`, `medium.claps`, `medium.theme`, `medium.fontSize`, `medium.comments.<postId>`, `medium.membership`, `medium.profile`.

## Notes

- Auth and account pages live in `pages/signin.tsx`, `pages/signup.tsx`, `pages/membership.tsx` and `pages/me.tsx`; shared copy is in `lib/accountCopy.ts`.
- `medium.profile.role` is `reader` or `writer`. `/me` shows writer tabs (stories/stats/earnings) only for writers; readers see overview/membership/settings. The header account link is labelled "Dashboard" for writers and "Account" for readers.
- Membership checkout is a local demo stored in `medium.membership`; no real payment is charged.
- Do not run `npm run build` while the dev server is running: it overwrites `.next` and makes the dev server return 500. Restart the dev server after a production build.
- Local drafts are published to the home feed and search through `useAllArticles`.
- Comments fall back to local storage when the Sanity write token is unavailable.
- Firebase Google sign-in requires the runtime host to be authorized in the Firebase console. The preview host is not in `authorizedDomains`, so the popup fails with `auth/unauthorized-domain`; `lib/authErrors.ts` maps auth codes and `components/GoogleDomainNotice.tsx` shows the exact host plus a Firebase console link. Google sign-in works on `localhost` because that domain is already authorized.

## Images

- `public/medium/` holds the cover images for the curated Medium stories. They were copied out of `cdn-images-1.medium.com` because that CDN answers 403 to hotlinked requests, which left every card thumbnail broken. `lib/mediumArticles.ts` points at the local files.
- `components/SafeImage.tsx` wraps `<img>` and swaps in `placeholder.svg` (or `avatar.svg`) when a source fails, so a dead remote URL never leaves an empty box.
- `pages/write.tsx` accepts a cover image by file picker, drag and drop, or clipboard paste. The image is resized to 1600px on the long edge and re-encoded on the client (WebP, falling back to JPEG) before it goes into the draft, because drafts live in `localStorage`.
- Draft bodies render `![alt](url)` lines as images in `pages/draft/[id].tsx`.

## Cloudflare Workers deployment

- Branch: `cloudflare-workers`. The Worker is live at `https://medium-clone.rumeshprasanga66.workers.dev` and `https://medium.ideawrot.online` (account `Rumeshprasanga66@gmail.com's Account`).
- Build/deploy: `npm run deploy:response-store` once, then `npm run build:vinext && npm run deploy:vinext`. Set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` first.
- `worker-entry.ts` wraps `vinext/server/fetch-handler` and makes `setInterval` non-fatal in the Workers runtime.
- Cloudflare requires React 19 (`vinext` peer dependency). `next build` on Next 12 fails with React 19, so keep this branch separate from `main` (React 18). Use `main` for local `next dev`.
- `@sanity/block-content-to-react` relies on React `defaultProps`, which React 19 removed. Every `<BlockContent>` must pass `serializers={{}}` and `imageOptions={{}}` explicitly.
- Firebase Auth still needs the Worker hostname (and any custom domain) added under Authentication → Settings → Authorized domains.

## Real Medium stories

- `lib/mediumArticles.ts` is a curated snapshot of real Medium stories. They use `source: "medium"` and keep the canonical Medium URL in `externalUrl`.
- `PostCard` labels them "Medium" and opens the original story in a new tab. They are not copied into Sanity, so the site only shows the title, excerpt, image, author and link.
- Refresh the snapshot from Medium tag RSS feeds (`nextjs`, `react`, `javascript`, `typescript`, `css`, `nodejs`, `web-development`, `programming`, `performance`, `software-development`) and keep attribution and canonical URLs.

## Internationalization

- `lib/i18n.tsx` — `I18nProvider`, `useI18n()`, `LOCALES` (English, Sinhala, Tamil, Romanian) and the main `t()` key map. Locale persists in `medium.locale`; the provider also sets `<html lang>`.
- `lib/infoContent.ts` — long-form translations for the static `/info/[slug]` pages, merged into `t()` lookups.
- Sinhala and Tamil webfonts (`Noto Sans Sinhala`, `Noto Sans Tamil`) are loaded in `pages/_document.tsx`; `styles/globals.css` switches `font-family` based on `html[lang]`.
- Pass the active locale to `formatDate(value, locale)` from `lib/posts.ts`; do not read `document` during render (causes hydration mismatches).
- Article text is translated at runtime through `lib/translate.ts` (`useTranslatedPost`, `useTranslatedMarkdown`) and `pages/api/translate.ts`. Titles stay English; subtitles and body text follow the selected locale. Draft markdown is translated line-by-line while code fences are left untouched.
- `/api/translate` proxies Google's `clients5.google.com/translate_a/t` endpoint, retries untranslated phrases, caches successful results in memory, and keeps technical terms/proper nouns in English when no translation is useful.
- Sinhala output is passed through `SI_FORMALIZE` in `pages/api/translate.ts` for formal written Sinhala (ලිඛිත භාෂාව). It removes spoken forms, keeps common technical words in English (task, code, AI, post, app, build, middleware, config, cache, etc.) while using formal written Sinhala grammar, and uses standard Sinhala for less common terms. Framework/library names stay in English. Bump `CACHE_VERSION` after changing that glossary so old cached strings are not reused.
- Hand-polished Sinhala article translations live in `lib/manualTranslations.ts`, keyed by slug. `useTranslatedPost` checks them first for `si`, so those articles bypass machine translation.
- Sinhala UI copy in `lib/i18n.tsx` and `lib/infoContent.ts` follows the same formal written style. `useTranslatedText` translates card descriptions and `useTranslatedPortableText` translates author bios.
