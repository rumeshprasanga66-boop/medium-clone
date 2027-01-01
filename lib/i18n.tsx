import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { infoContent } from "./infoContent";

export type Locale = "en" | "si" | "ta" | "ro";

export const LOCALES: { code: Locale; label: string; htmlLang: string }[] = [
  { code: "en", label: "English", htmlLang: "en" },
  { code: "si", label: "සිංහල", htmlLang: "si" },
  { code: "ta", label: "தமிழ்", htmlLang: "ta" },
  { code: "ro", label: "Română", htmlLang: "ro" },
];

const STORAGE_KEY = "medium.locale";

const en = {
  "nav.home": "Home",
  "nav.following": "Following",
  "nav.readingList": "Reading list",
  "nav.write": "Write",
  "nav.search": "Search",
  "nav.searchPlaceholder": "Search Mediam.lk",
  "nav.signIn": "Sign In",
  "nav.signOut": "Sign out",
  "nav.getStarted": "Get Started",
  "nav.profile": "Profile",
  "nav.notifications": "Notifications",
  "nav.writeStory": "Write a story",
  "nav.accountMenu": "Account menu",
  "nav.toggleTheme": "Toggle dark mode",
  "nav.language": "Language",

  "common.stories": "Stories",
  "common.story": "Story",
  "common.draft": "Draft",
  "common.published": "Published",
  "common.publish": "Publish",
  "common.unpublish": "Unpublish",
  "common.edit": "Edit",
  "common.view": "View",
  "common.delete": "Delete",
  "common.saveDraft": "Save draft",
  "common.preview": "Preview",
  "common.newStory": "New story",
  "common.untitled": "Untitled",
  "common.minRead": "{count} min read",
  "common.follow": "Follow",
  "common.following": "Following",
  "common.backToMedium": "Back to Mediam.lk",
  "common.reader": "Mediam.lk reader",
  "common.local": "Local",
  "common.saveToReadingList": "Save to reading list",
  "common.removeFromReadingList": "Remove from reading list",
  "common.clapForStory": "Clap for this story",
  "common.words": "{count} words",
  "common.loading": "Loading...",

  "hero.titleRest": "is a place to write, read, and connect",
  "hero.subtitle":
    "It is easy and free to post your thinking on any topic and connect with millions of readers.",
  "hero.startWriting": "Start writing",
  "hero.exploreStories": "Explore stories",

  "home.forYou": "For you",
  "home.following": "Following",
  "home.trending": "Trending",
  "home.notFollowingTitle": "You are not following anyone yet",
  "home.notFollowingBody":
    "Follow authors to see their latest stories here. Every author page has a follow button.",
  "home.discoverAuthors": "Discover authors",
  "home.emptyTitle": "Nothing here yet",
  "home.emptyBody": "Write the first story or check back soon.",
  "home.writeStory": "Write a story",
  "home.search": "Search",
  "home.readingList": "Reading list",
  "home.metaDescription":
    "A Mediam.lk clone built with Next.js, Tailwind CSS and Sanity.",

  "search.title": "Search",
  "search.placeholder": "Search stories, people and topics",
  "search.people": "People",
  "search.topics": "Topics",
  "search.noStories": "No stories found for “{query}”",
  "search.noPeople": "No people found.",
  "search.noTopics": "No topics found.",
  "search.tryDifferent": "Try a different keyword, author name or topic.",
  "search.authorOnMedium": "Author on Mediam.lk",

  "reading.countOne": "{count} story saved on this device",
  "reading.countMany": "{count} stories saved on this device",
  "reading.findMore": "Find more stories",
  "reading.emptyTitle": "Your reading list is empty",
  "reading.emptyBody":
    "Tap the bookmark icon on any story to save it here for later.",
  "reading.browse": "Browse stories",

  "following.countOne": "{count} story from authors you follow",
  "following.countMany": "{count} stories from authors you follow",
  "following.emptyTitle": "Follow authors to build your feed",
  "following.emptyBody":
    "Pick a few writers below. Their stories will show up here and in the Following tab on the home page.",
  "following.authorsTitle": "Authors on Mediam.lk",
  "following.viewProfile": "View profile and stories",

  "write.editStory": "Edit story",
  "write.words": "{words} words · {minutes} min read",
  "write.titlePlaceholder": "Title",
  "write.subtitlePlaceholder": "Write a subtitle or short description",
  "write.topicsLabel": "Topics (comma separated, up to 3)",
  "write.topicsPlaceholder": "Next.js, React, JavaScript",
  "write.coverLabel": "Cover image",
  "write.coverPlaceholder": "https://...",
  "write.coverUpload": "Upload a cover image",
  "write.coverDrop": "Drag and drop, paste, or click to choose a file",
  "write.coverReplace": "Replace image",
  "write.coverRemove": "Remove image",
  "write.coverOrUrl": "Or paste an image URL",
  "write.coverInvalid": "That file could not be used as an image.",
  "write.coverProcessing": "Preparing image...",
  "write.coverReady": "Cover image added.",
  "write.storageFull": "This browser is out of storage for drafts. Use a smaller image or delete an old draft.",
  "write.bodyPlaceholder":
    "Tell your story...\n\nUse # Heading, ## Subheading, > quote, - list item and ``` code fences.",
  "write.noticeMissing": "Add a title and some story content first.",
  "write.noticeSaved": "Draft saved on this device.",
  "write.note":
    "Stories are saved in this browser so you can write and publish without a backend token. Published stories appear on the home feed on this device.",
  "write.yourDrafts": "Your drafts",
  "write.noDrafts": "No drafts yet. Your saved stories will show up here.",

  "draft.notFoundTitle": "Story not found",
  "draft.notFoundBody":
    "This story is not saved in this browser. Drafts live on the device where they were written.",
  "draft.goEditor": "Go to the editor",
  "draft.savedOnDevice": "Saved on this device",
  "draft.saveAria": "Save to reading list",

  "author.storiesBy": "Stories by {name}",
  "author.writer": "Writer on Mediam.lk.",
  "author.countOne": "{count} story · {minutes} min read",
  "author.countMany": "{count} stories · {minutes} min read",

  "tag.topic": "Topic",
  "tag.countOne": "{count} story about {label}",
  "tag.countMany": "{count} stories about {label}",
  "tag.emptyTitle": "No stories in this topic yet",
  "tag.emptyBody": "Write the first story about {label}.",

  "notifications.subtitle":
    "Updates from writers you follow and activity on your stories.",
  "notifications.empty":
    "No notifications yet. Follow a few writers and their new stories will show up here.",
  "notifications.findWriters": "Find writers to follow",
  "notifications.published": "{name} published a new story",
  "notifications.claps": "Your story received {count} claps",

  "profile.signInPrompt":
    "Sign in to see your stories, reading list and follow activity.",
  "profile.drafts": "Drafts",
  "profile.claps": "Claps",
  "profile.saved": "Saved",
  "profile.yourStories": "Your stories",
  "profile.noStories": "You have not written anything yet.",
  "profile.startStory": "Start a story",
  "profile.untitled": "Untitled story",
  "profile.edit": "Edit",

  "auth.join": "Join Mediam.lk.",
  "auth.joinBody":
    "Create an account to receive great stories in your inbox, personalize your homepage, and follow authors and topics that you love.",
  "auth.signUpGoogle": "Sign up with Google",
  "auth.signUpEmail": "Sign up with Email",
  "auth.haveAccount": "Already have an account?",
  "auth.termsSignUp":
    "Click “Sign Up” to agree to Mediam.lk's Terms of Service and acknowledge that Mediam.lk's Privacy Policy applies to you.",
  "auth.welcomeBack": "Welcome back.",
  "auth.signInGoogle": "Sign in with Google",
  "auth.signInEmail": "Sign in with Email",
  "auth.noAccount": "No account?",
  "auth.createOne": "Create one",
  "auth.termsSignIn":
    "Click “Sign In” to agree to Mediam.lk's Terms of Service and acknowledge that Mediam.lk's Privacy Policy applies to you.",
  "auth.signUpEmailTitle": "Sign up with email",
  "auth.signUpEmailBody": "Enter your email address to create an account.",
  "auth.yourEmail": "Your Email",
  "auth.yourPassword": "Your password",
  "auth.continue": "Continue",
  "auth.invalidCreds": "Invalid mail or password",
  "auth.emailInUse": "Email already in use",
  "auth.weakPassword": "Weak Password",
  "auth.allSignUpOptions": "All sign up options",
  "auth.signInEmailTitle": "Sign in with email",
  "auth.signInEmailBody":
    "Enter the email address & password associated with your account, and we’ll send you right to home page.",
  "auth.success": "Successed",

  "share.aria": "Share this story",
  "share.x": "Share on X",
  "share.linkedin": "Share on LinkedIn",
  "share.facebook": "Share on Facebook",
  "share.email": "Email",
  "share.copy": "Copy link",
  "share.copied": "Link copied!",
  "share.more": "More options",

  "toc.title": "Table of contents",

  "post.responses": "Responses ({count})",
  "post.translating": "Translating article…",
  "post.commentPlaceholder": "what are your thoughts...",
  "post.response": "Response",
  "post.sending": "Response...",
  "post.beFirst": "Be the first to respond.",
  "post.savedLocally": "Saved locally",
  "post.commentSent": "Your comment has been sent!",
  "post.commentSentLocal": "Saved on this device and shown below.",
  "post.commentSentRemote": "Once it gets approved it will display below!",
  "post.moreFromMedium": "More From Mediam.lk",
  "post.fromMedium": "From Mediam.lk",
  "post.searchPlaceholder": "Search..",
  "post.shareIdeas": "Share your ideas with millions of readers.",
  "post.followed": "Followed",
  "post.subscribe": "Subscribe",
  "post.yourEmail": "Your Email",
  "post.guestReader": "Guest reader",
  "post.communityGuidelines": "View Community Guidelines",
  "post.likes": "Likes",
  "post.respond": "Respond",
  "post.decreaseText": "Decrease text size",
  "post.increaseText": "Increase text size",
  "post.linkCopied": "Link copied!",
  "post.cancel": "Cancel",
  "post.noResponses": "There are currently no responses for this story.",
  "post.subscribeThanks": "thank you for your subscription",
  "post.subscribeDaily": "You will be getting daily news about {name} posts",
  "post.subscribeHeading": "Get an email whenever {name} publishes.",
  "post.invalidEmail": "Enter a valid email address.",
  "post.subscribeNote":
    "By signing up, you will create a Mediam.lk account if you don’t already have one. Review our Privacy Policy for more information about our privacy practices.",
  "post.moreFrom": "more from {name}",

  "info.help": "Help",
  "info.status": "Status",
  "info.writers": "Writers",
  "info.blog": "Blog",
  "info.careers": "Careers",
  "info.privacy": "Privacy",
  "info.terms": "Terms",
  "info.about": "About",
  "info.knowable": "Knowable",
  "legacy.search": "Search",
  "legacy.searchPlaceholder": "Search Mediam.lk",
  "legacy.notWorking": "Not working yet",
  "legacy.almostThere": "Almost there!",
  "legacy.finishAccount": "Finish creating your account for the full Mediam.lk experience.",
  "legacy.fullName": "Your full name",
  "legacy.fullNamePlaceholder": "Full Name",
  "legacy.yourEmail": "Your email:",
  "legacy.createAccount": "Create account",
} as const;

type MessageKey = keyof typeof en;

const si: Record<MessageKey, string> = {
  "nav.home": "මුල් පිටුව",
  "nav.following": "පිළිපැදීම",
  "nav.readingList": "කියවීම් ලැයිස්තුව",
  "nav.write": "ලිවීම",
  "nav.search": "සෙවීම",
  "nav.searchPlaceholder": "Mediam.lk සෙවීම",
  "nav.signIn": "පිවිසීම",
  "nav.signOut": "පිටවීම",
  "nav.getStarted": "ආරම්භ කිරීම",
  "nav.profile": "පැතිකඩ",
  "nav.notifications": "දැනුම්දීම්",
  "nav.writeStory": "කතාවක් ලිවීම",
  "nav.accountMenu": "ගිණුම් මෙනුව",
  "nav.toggleTheme": "අඳුරු මාදිලිය මාරු කිරීම",
  "nav.language": "භාෂාව",

  "common.stories": "කතා",
  "common.story": "කතාව",
  "common.draft": "කෙටුම්පත",
  "common.published": "ප්‍රකාශිත",
  "common.publish": "ප්‍රකාශ කිරීම",
  "common.unpublish": "ප්‍රකාශය ඉවත් කිරීම",
  "common.edit": "සංස්කරණය",
  "common.view": "නැරඹීම",
  "common.delete": "මැකීම",
  "common.saveDraft": "කෙටුම්පත සුරැකීම",
  "common.preview": "පෙරදසුන",
  "common.newStory": "නව කතාව",
  "common.untitled": "ශීර්ෂයක් නොමැති",
  "common.minRead": "මිනිත්තු {count}ක කියවීම",
  "common.follow": "පිළිපැදීම",
  "common.following": "පිළිපැදීම",
  "common.backToMedium": "Mediam.lk වෙත ආපසු",
  "common.reader": "Mediam.lk පාඨකයා",
  "common.local": "දේශීය",
  "common.saveToReadingList": "කියවීම් ලැයිස්තුවට සුරැකීම",
  "common.removeFromReadingList": "කියවීම් ලැයිස්තුවෙන් ඉවත් කිරීම",
  "common.clapForStory": "මෙම කතාවට අත්පුඩි ගැසීම",
  "common.words": "වචන {count}",
  "common.loading": "පූරණය වෙමින් පවතී...",

  "hero.titleRest": "යනු ලිවීමට, කියවීමට සහ සම්බන්ධ වීමට ස්ථානයකි",
  "hero.subtitle":
    "ඕනෑම මාතෘකාවක් පිළිබඳ ඔබේ අදහස් පළ කිරීමට සහ මිලියන ගණනක් පාඨකයින් සමඟ සම්බන්ධ වීමට එය පහසු සහ නොමිලේ.",
  "hero.startWriting": "ලිවීම ආරම්භ කිරීම",
  "hero.exploreStories": "කතා ගවේෂණය කිරීම",

  "home.forYou": "ඔබ සඳහා",
  "home.following": "පිළිපැදීම",
  "home.trending": "ජනප්‍රිය",
  "home.notFollowingTitle": "ඔබ තවමත් කිසිවෙකු පිළිපැද නැත",
  "home.notFollowingBody":
    "ඔවුන්ගේ නවතම කතා මෙහි නැරඹීමට කතුවරුන් පිළිපැදිය යුතුය. සෑම කතු පිටුවකම පිළිපැදීමේ බොත්තමක් ඇත.",
  "home.discoverAuthors": "කතුවරුන් සොයා ගැනීම",
  "home.emptyTitle": "තවමත් මෙහි කිසිවක් නොමැත",
  "home.emptyBody": "පළමු කතාව ලියන්න හෝ සුළු වේලාවකින් නැවත නැරඹීමට උත්සාහ කරන්න.",
  "home.writeStory": "කතාවක් ලිවීම",
  "home.search": "සෙවීම",
  "home.readingList": "කියවීම් ලැයිස්තුව",
  "home.metaDescription":
    "Next.js, Tailwind CSS සහ Sanity සමඟ නිර්මිත Mediam.lk පිටපතක්.",

  "search.title": "සෙවීම",
  "search.placeholder": "කතා, පුද්ගලයින් සහ මාතෘකා සෙවීම",
  "search.people": "පුද්ගලයින්",
  "search.topics": "මාතෘකා",
  "search.noStories": "“{query}” සඳහා කතා හමු නොවීය",
  "search.noPeople": "පුද්ගලයින් හමු නොවීය.",
  "search.noTopics": "මාතෘකා හමු නොවීය.",
  "search.tryDifferent": "වෙනත් වචනයක්, කතුවරුන්ගේ නමක් හෝ මාතෘකාවක් උත්සාහ කිරීම",
  "search.authorOnMedium": "Mediam.lk හි කතුවරයා",

  "reading.countOne": "මෙම උපාංගයේ සුරකින ලද කතා {count}ක්",
  "reading.countMany": "මෙම උපාංගයේ සුරකින ලද කතා {count}ක්",
  "reading.findMore": "තවත් කතා සෙවීම",
  "reading.emptyTitle": "ඔබේ කියවීම් ලැයිස්තුව හිස්ය",
  "reading.emptyBody":
    "පසුව කියවීමට කැමති ඕනෑම කතාවක bookmark අයිකනය තට්ටු කරන්න.",
  "reading.browse": "කතා නැරඹීම",

  "following.countOne": "ඔබ පිළිපදින කතුවරුන්ගේ කතා {count}ක්",
  "following.countMany": "ඔබ පිළිපදින කතුවරුන්ගේ කතා {count}ක්",
  "following.emptyTitle": "ඔබේ feed එක ගොඩනැගීමට කතුවරුන් පිළිපැදිය යුතුය",
  "following.emptyBody":
    "පහත ලේඛකයින් කිහිප දෙනෙකු තෝරන්න. ඔවුන්ගේ කතා මෙහි සහ මුල් පිටුවේ Following ටැබයේ දිස්වේ.",
  "following.authorsTitle": "Mediam.lk හි කතුවරු",
  "following.viewProfile": "පැතිකඩ සහ කතා නැරඹීම",

  "write.editStory": "කතාව සංස්කරණය කිරීම",
  "write.words": "වචන {words} · මිනිත්තු {minutes}ක කියවීම",
  "write.titlePlaceholder": "මාතෘකාව",
  "write.subtitlePlaceholder": "උපමාතෘකාවක් හෝ කෙටි විස්තරයක් ලිවීම",
  "write.topicsLabel": "මාතෘකා (කොමාවෙන් වෙන් කර, උපරිම 3)",
  "write.topicsPlaceholder": "Next.js, React, JavaScript",
  "write.coverLabel": "ආවරණ රූපය",
  "write.coverPlaceholder": "https://...",
  "write.coverUpload": "ආවරණ රූපයක් උඩුගත කරන්න",
  "write.coverDrop": "ඇද දමන්න, අලවන්න හෝ ගොනුවක් තෝරන්න",
  "write.coverReplace": "රූපය මාරු කරන්න",
  "write.coverRemove": "රූපය ඉවත් කරන්න",
  "write.coverOrUrl": "හෝ රූප URL එකක් අලවන්න",
  "write.coverInvalid": "එම ගොනුව රූපයක් ලෙස භාවිත කළ නොහැක.",
  "write.coverProcessing": "රූපය සූදානම් වෙමින්...",
  "write.coverReady": "ආවරණ රූපය එක් කරන ලදී.",
  "write.storageFull": "මෙම බ්‍රව්සරයේ කෙටුම්පත් සඳහා ගබඩා ඉඩ අවසන්. කුඩා රූපයක් භාවිත කරන්න හෝ පැරණි කෙටුම්පතක් මකන්න.",
  "write.bodyPlaceholder":
    "ඔබේ කතාව ලියන්න...\n\n# ශීර්ෂය, ## උපශීර්ෂය, > උපුටා දැක්වීම, - ලැයිස්තු අයිතමය සහ ``` කේත කොටු භාවිතා කරන්න.",
  "write.noticeMissing": "පළමුව මාතෘකාවක් සහ කතා අන්තර්ගතයක් එක් කිරීම අවශ්‍යයි.",
  "write.noticeSaved": "කෙටුම්පත මෙම උපාංගයේ සුරකින ලදී.",
  "write.note":
    "කතා මෙම බ්‍රව්සරයේ සුරකින අතර බැකෙන්ඩ් ටෝකනයක් නොමැතිව ලිවීමට හා ප්‍රකාශ කිරීමට හැකිය. ප්‍රකාශිත කතා මෙම උපාංගයේ මුල් පිටුවේ දිස්වේ.",
  "write.yourDrafts": "ඔබේ කෙටුම්පත්",
  "write.noDrafts": "තවමත් කෙටුම්පත් නොමැත. ඔබ සුරකින කතා මෙහි දිස්වේ.",

  "draft.notFoundTitle": "කතාව හමු නොවීය",
  "draft.notFoundBody":
    "මෙම කතාව මෙම බ්‍රව්සරයේ සුරකා නොමැත. කෙටුම්පත් ලියූ උපාංගයේ පවතී.",
  "draft.goEditor": "සංස්කාරකයට යාම",
  "draft.savedOnDevice": "මෙම උපාංගයේ සුරකින ලදී",
  "draft.saveAria": "කියවීම් ලැයිස්තුවට සුරැකීම",

  "author.storiesBy": "{name} ගේ කතා",
  "author.writer": "Mediam.lk හි ලේඛකයෙකි.",
  "author.countOne": "කතා {count} · මිනිත්තු {minutes}ක කියවීම",
  "author.countMany": "කතා {count} · මිනිත්තු {minutes}ක කියවීම",

  "tag.topic": "මාතෘකාව",
  "tag.countOne": "{label} පිළිබඳ කතා {count}ක්",
  "tag.countMany": "{label} පිළිබඳ කතා {count}ක්",
  "tag.emptyTitle": "මෙම මාතෘකාවේ තවමත් කතා නොමැත",
  "tag.emptyBody": "{label} පිළිබඳ පළමු කතාව ලිවීම",

  "notifications.subtitle":
    "ඔබ පිළිපදින ලේඛකයින්ගේ යාවත්කාලීන සහ ඔබේ කතාවල ක්‍රියාකාරකම්.",
  "notifications.empty":
    "තවමත් දැනුම්දීම් නොමැත. ලේඛකයින් කිහිප දෙනෙකු පිළිපැදිය යුතුය. ඔවුන්ගේ නව කතා මෙහි දිස්වේ.",
  "notifications.findWriters": "පිළිපැදිය යුතු ලේඛකයින් සෙවීම",
  "notifications.published": "{name} නව කතාවක් ප්‍රකාශ කළේය",
  "notifications.claps": "ඔබේ කතාවට අත්පුඩි {count}ක් ලැබුණි",

  "profile.signInPrompt":
    "ඔබේ කතා, කියවීම් ලැයිස්තුව සහ පිළිපැදීම් බැලීමට පිවිසෙන්න.",
  "profile.drafts": "කෙටුම්පත්",
  "profile.claps": "අත්පුඩි",
  "profile.saved": "සුරකින ලද",
  "profile.yourStories": "ඔබේ කතා",
  "profile.noStories": "ඔබ තවමත් කිසිවක් ලියා නොමැත.",
  "profile.startStory": "කතාවක් ආරම්භ කිරීම",
  "profile.untitled": "ශීර්ෂයක් නොමැති කතාව",
  "profile.edit": "සංස්කරණය",

  "auth.join": "Mediam.lk වෙත එක්වීම.",
  "auth.joinBody":
    "විශිෂ්ට කතා ඔබේ ඊමේල් එකට ලබා ගැනීමට, මුල් පිටුව පුද්ගලීකරණය කිරීමට සහ ඔබට ආදරණීය කතුවරුන් හා මාතෘකා පිළිපැදීමට ගිණුමක් සාදන්න.",
  "auth.signUpGoogle": "Google සමඟ ලියාපදිංචි වීම",
  "auth.signUpEmail": "ඊමේල් සමඟ ලියාපදිංචි වීම",
  "auth.haveAccount": "දැනටමත් ගිණුමක් තිබේද?",
  "auth.termsSignUp":
    "“ලියාපදිංචි වන්න” ක්ලික් කිරීමෙන් ඔබ Mediam.lk හි සේවා කොන්දේසි වලට එකඟ වන අතර Mediam.lk හි රහස්‍යතා ප්‍රතිපත්තිය ඔබට අදාළ වන බව පිළිගනී.",
  "auth.welcomeBack": "නැවත සාදරයෙන් පිළිගනිමු.",
  "auth.signInGoogle": "Google සමඟ පිවිසීම",
  "auth.signInEmail": "ඊමේල් සමඟ පිවිසීම",
  "auth.noAccount": "ගිණුමක් නැද්ද?",
  "auth.createOne": "ගිණුමක් සෑදීම",
  "auth.termsSignIn":
    "“පිවිසෙන්න” ක්ලික් කිරීමෙන් ඔබ Mediam.lk හි සේවා කොන්දේසි වලට එකඟ වන අතර Mediam.lk හි රහස්‍යතා ප්‍රතිපත්තිය ඔබට අදාළ වන බව පිළිගනී.",
  "auth.signUpEmailTitle": "ඊමේල් සමඟ ලියාපදිංචි වීම",
  "auth.signUpEmailBody": "ගිණුමක් සෑදීමට ඔබේ ඊමේල් ලිපිනය ඇතුළත් කරන්න.",
  "auth.yourEmail": "ඔබේ ඊමේල්",
  "auth.yourPassword": "ඔබේ මුරපදය",
  "auth.continue": "ඉදිරියට",
  "auth.invalidCreds": "වලංගු නොවන ඊමේල් හෝ මුරපදය",
  "auth.emailInUse": "ඊමේල් දැනටමත් භාවිතයේ ඇත",
  "auth.weakPassword": "දුර්වල මුරපදය",
  "auth.allSignUpOptions": "සියලු ලියාපදිංචි වීමේ විකල්ප",
  "auth.signInEmailTitle": "ඊමේල් සමඟ පිවිසීම",
  "auth.signInEmailBody":
    "ඔබේ ගිණුමට අදාළ ඊමේල් ලිපිනය සහ මුරපදය ඇතුළත් කරන්න, අපි ඔබව මුල් පිටුවට යවන්නෙමු.",
  "auth.success": "සාර්ථකයි",

  "share.aria": "මෙම කතාව බෙදාගැනීම",
  "share.x": "X හි බෙදාගැනීම",
  "share.linkedin": "LinkedIn හි බෙදාගැනීම",
  "share.facebook": "Facebook හි බෙදාගැනීම",
  "share.email": "ඊමේල්",
  "share.copy": "සබැඳිය පිටපත් කිරීම",
  "share.copied": "සබැඳිය පිටපත් විය!",
  "share.more": "තවත් විකල්ප",

  "toc.title": "අන්තර්ගත වගුව",

  "post.responses": "පිළිතුරු ({count})",
  "post.translating": "ලිපිය පරිවර්තනය වෙමින් පවතී...",
  "post.commentPlaceholder": "ඔබේ අදහස් කුමක්ද?",
  "post.response": "පිළිතුරු දීම",
  "post.sending": "යවමින් පවතී...",
  "post.beFirst": "පළමු පිළිතුරු දෙන්නා වන්න.",
  "post.savedLocally": "දේශීයව සුරකින ලදී",
  "post.commentSent": "ඔබේ අදහස යවා ඇත!",
  "post.commentSentLocal": "මෙම උපාංගයේ සුරකින ලද අතර පහත දිස්වේ.",
  "post.commentSentRemote": "අනුමත වූ පසු එය පහත දිස්වේ!",
  "post.moreFromMedium": "Mediam.lk වෙතින් තවත්",
  "post.fromMedium": "Mediam.lk වෙතින්",
  "post.searchPlaceholder": "සෙවීම...",
  "post.shareIdeas": "ඔබේ අදහස් මිලියන ගණනක් පාඨකයින් සමඟ බෙදාගැනීම.",
  "post.followed": "පිළිපැදීම",
  "post.subscribe": "දායක වීම",
  "post.yourEmail": "ඔබේ ඊමේල්",
  "post.guestReader": "අමුත්තෙකු ලෙස පාඨකයා",
  "post.communityGuidelines": "ප්‍රජා මාර්ගෝපදේශ නැරඹීම",
  "post.likes": "අත්පුඩි",
  "post.respond": "පිළිතුරු දීම",
  "post.decreaseText": "අකුරු ප්‍රමාණය අඩු කිරීම",
  "post.increaseText": "අකුරු ප්‍රමාණය වැඩි කිරීම",
  "post.linkCopied": "සබැඳිය පිටපත් විය!",
  "post.cancel": "අවලංගු කිරීම",
  "post.noResponses": "මෙම කතාවට තවමත් පිළිතුරු නොමැත.",
  "post.subscribeThanks": "දායකත්වයට ස්තූතියි",
  "post.subscribeDaily": "{name} ගේ පළ කිරීම් පිළිබඳ දෛනික පුවත් ඔබට ලැබේ",
  "post.subscribeHeading": "{name} ප්‍රකාශ කරන සෑම විටම ඊමේල් එකක් ලබා ගැනීම.",
  "post.invalidEmail": "වලංගු ඊමේල් ලිපිනයක් ඇතුළත් කරන්න.",
  "post.subscribeNote":
    "ලියාපදිංචි වීමෙන් ඔබට දැනටමත් ගිණුමක් නොමැති නම් Mediam.lk ගිණුමක් සාදනු ඇත. අපගේ රහස්‍යතා පිළිවෙත් පිළිබඳ තොරතුරු සඳහා අපගේ රහස්‍යතා ප්‍රතිපත්තිය බලන්න.",
  "post.moreFrom": "{name} ගෙන් තවත්",

  "info.help": "උදව්",
  "info.status": "තත්ත්වය",
  "info.writers": "ලේඛකයින්",
  "info.blog": "බ්ලොග්",
  "info.careers": "රැකියා",
  "info.privacy": "රහස්‍යතාව",
  "info.terms": "කොන්දේසි",
  "info.about": "පිළිබඳව",
  "info.knowable": "දැනගත හැකි",
  "legacy.search": "සෙවීම",
  "legacy.searchPlaceholder": "Mediam.lk සෙවීම",
  "legacy.notWorking": "තවමත් ක්‍රියා නොකරයි",
  "legacy.almostThere": "ආසන්නයි!",
  "legacy.finishAccount": "සම්පූර්ණ Mediam.lk අත්දැකීම සඳහා ඔබේ ගිණුම සෑදීම අවසන් කරන්න.",
  "legacy.fullName": "ඔබේ සම්පූර්ණ නම",
  "legacy.fullNamePlaceholder": "සම්පූර්ණ නම",
  "legacy.yourEmail": "ඔබේ ඊමේල්:",
  "legacy.createAccount": "ගිණුම සෑදීම",
};

const ta: Record<MessageKey, string> = {
  "nav.home": "முகப்பு",
  "nav.following": "பின்தொடர்வது",
  "nav.readingList": "படிப்புப் பட்டியல்",
  "nav.write": "எழுது",
  "nav.search": "தேடு",
  "nav.searchPlaceholder": "Mediam.lk தேடு",
  "nav.signIn": "உள்நுழை",
  "nav.signOut": "வெளியேறு",
  "nav.getStarted": "தொடங்கு",
  "nav.profile": "சுயவிவரம்",
  "nav.notifications": "அறிவிப்புகள்",
  "nav.writeStory": "ஒரு கதை எழுதுங்கள்",
  "nav.accountMenu": "கணக்கு மெனு",
  "nav.toggleTheme": "இருண்ட பயன்முறையை மாற்று",
  "nav.language": "மொழி",

  "common.stories": "கதைகள்",
  "common.story": "கதை",
  "common.draft": "வரைவு",
  "common.published": "வெளியிடப்பட்டது",
  "common.publish": "வெளியிடு",
  "common.unpublish": "வெளியீட்டை நீக்கு",
  "common.edit": "திருத்து",
  "common.view": "பார்",
  "common.delete": "நீக்கு",
  "common.saveDraft": "வரைவைச் சேமி",
  "common.preview": "முன்னோட்டம்",
  "common.newStory": "புதிய கதை",
  "common.untitled": "தலைப்பற்றது",
  "common.minRead": "{count} நிமிட வாசிப்பு",
  "common.follow": "பின்தொடர்",
  "common.following": "பின்தொடர்கிறீர்கள்",
  "common.backToMedium": "Mediam.lk க்குத் திரும்பு",
  "common.reader": "Mediam.lk வாசகர்",
  "common.local": "உள்ளூர்",
  "common.saveToReadingList": "படிப்புப் பட்டியலில் சேமி",
  "common.removeFromReadingList": "படிப்புப் பட்டியலிலிருந்து நீக்கு",
  "common.clapForStory": "இந்தக் கதைக்குக் கைத்தட்டுங்கள்",
  "common.words": "{count} சொற்கள்",
  "common.loading": "ஏற்றப்படுகிறது...",

  "hero.titleRest": "என்பது எழுத, படிக்க மற்றும் இணைவதற்கான ஒரு இடம்",
  "hero.subtitle":
    "எந்தத் தலைப்பிலும் உங்கள் சிந்தனைகளைப் பகிரவும், மில்லியன் கணக்கான வாசகர்களுடன் இணையவும் இது எளிதானது மற்றும் இலவசமானது.",
  "hero.startWriting": "எழுதத் தொடங்கு",
  "hero.exploreStories": "கதைகளை ஆராயுங்கள்",

  "home.forYou": "உங்களுக்காக",
  "home.following": "பின்தொடர்வது",
  "home.trending": "பிரபலமானவை",
  "home.notFollowingTitle": "நீங்கள் இன்னும் யாரையும் பின்தொடரவில்லை",
  "home.notFollowingBody":
    "அவர்களின் சமீபத்திய கதைகளை இங்கே காண எழுத்தாளர்களைப் பின்தொடருங்கள். ஒவ்வொரு எழுத்தாளர் பக்கத்திலும் பின்தொடர் பொத்தான் உள்ளது.",
  "home.discoverAuthors": "எழுத்தாளர்களைக் கண்டறியுங்கள்",
  "home.emptyTitle": "இங்கே இன்னும் எதுவும் இல்லை",
  "home.emptyBody":
    "முதல் கதையை எழுதுங்கள் அல்லது சிறிது நேரத்தில் மீண்டும் பாருங்கள்.",
  "home.writeStory": "ஒரு கதை எழுதுங்கள்",
  "home.search": "தேடு",
  "home.readingList": "படிப்புப் பட்டியல்",
  "home.metaDescription":
    "Next.js, Tailwind CSS மற்றும் Sanity மூலம் உருவாக்கப்பட்ட Mediam.lk படி.",

  "search.title": "தேடு",
  "search.placeholder": "கதைகள், நபர்கள் மற்றும் தலைப்புகளைத் தேடுங்கள்",
  "search.people": "நபர்கள்",
  "search.topics": "தலைப்புகள்",
  "search.noStories": "“{query}”க்கான கதைகள் எதுவும் கிடைக்கவில்லை",
  "search.noPeople": "நபர்கள் யாரும் கிடைக்கவில்லை.",
  "search.noTopics": "தலைப்புகள் எதுவும் கிடைக்கவில்லை.",
  "search.tryDifferent": "வேறு சொல், எழுத்தாளர் பெயர் அல்லது தலைப்பை முயற்சிக்கவும்.",
  "search.authorOnMedium": "Mediam.lk இல் எழுத்தாளர்",

  "reading.countOne": "இந்தச் சாதனத்தில் சேமிக்கப்பட்ட {count} கதை",
  "reading.countMany": "இந்தச் சாதனத்தில் சேமிக்கப்பட்ட {count} கதைகள்",
  "reading.findMore": "மேலும் கதைகளைக் கண்டறியுங்கள்",
  "reading.emptyTitle": "உங்கள் படிப்புப் பட்டியல் காலியாக உள்ளது",
  "reading.emptyBody":
    "பின்னர் படிக்க எந்தக் கதையிலும் புக்மார்க் ஐகானைத் தட்டுங்கள்.",
  "reading.browse": "கதைகளைப் பாருங்கள்",

  "following.countOne": "நீங்கள் பின்தொடரும் எழுத்தாளர்களின் {count} கதை",
  "following.countMany": "நீங்கள் பின்தொடரும் எழுத்தாளர்களின் {count} கதைகள்",
  "following.emptyTitle":
    "உங்கள் ஊட்டத்தை உருவாக்க எழுத்தாளர்களைப் பின்தொடருங்கள்",
  "following.emptyBody":
    "கீழே சில எழுத்தாளர்களைத் தேர்ந்தெடுங்கள். அவர்களின் கதைகள் இங்கேயும் முகப்புப் பக்கத்தின் பின்தொடர்வது தாவலிலும் தோன்றும்.",
  "following.authorsTitle": "Mediam.lk இல் உள்ள எழுத்தாளர்கள்",
  "following.viewProfile": "சுயவிவரத்தையும் கதைகளையும் பார்க்கவும்",

  "write.editStory": "கதையைத் திருத்து",
  "write.words": "{words} சொற்கள் · {minutes} நிமிட வாசிப்பு",
  "write.titlePlaceholder": "தலைப்பு",
  "write.subtitlePlaceholder":
    "துணைத்தலைப்பு அல்லது சிறு விளக்கத்தை எழுதுங்கள்",
  "write.topicsLabel": "தலைப்புகள் (கமாவால் பிரிக்கப்பட்டு, அதிகபட்சம் 3)",
  "write.topicsPlaceholder": "Next.js, React, JavaScript",
  "write.coverLabel": "அட்டைப் படம்",
  "write.coverPlaceholder": "https://...",
  "write.coverUpload": "அட்டைப் படத்தைப் பதிவேற்று",
  "write.coverDrop": "இழுத்து விடுங்கள், ஒட்டுங்கள் அல்லது கோப்பைத் தேர்ந்தெடுங்கள்",
  "write.coverReplace": "படத்தை மாற்று",
  "write.coverRemove": "படத்தை நீக்கு",
  "write.coverOrUrl": "அல்லது பட URL ஒட்டுங்கள்",
  "write.coverInvalid": "அந்தக் கோப்பைப் படமாகப் பயன்படுத்த முடியாது.",
  "write.coverProcessing": "படம் தயாராகிறது...",
  "write.coverReady": "அட்டைப் படம் சேர்க்கப்பட்டது.",
  "write.storageFull": "இந்த உலாவியில் வரைவுகளுக்கான இடம் முடிந்தது. சிறிய படத்தைப் பயன்படுத்துங்கள் அல்லது பழைய வரைவை நீக்குங்கள்.",
  "write.bodyPlaceholder":
    "உங்கள் கதையைச் சொல்லுங்கள்...\n\n# தலைப்பு, ## துணைத்தலைப்பு, > மேற்கோள், - பட்டியல் உருப்படி மற்றும் ``` குறியீட்டுத் தொகுதிகளைப் பயன்படுத்துங்கள்.",
  "write.noticeMissing":
    "முதலில் ஒரு தலைப்பையும் சிறிது கதை உள்ளடக்கத்தையும் சேர்க்கவும்.",
  "write.noticeSaved": "வரைவு இந்தச் சாதனத்தில் சேமிக்கப்பட்டது.",
  "write.note":
    "கதைகள் இந்த உலாவியில் சேமிக்கப்படுவதால், பின்தள டோக்கன் இல்லாமல் எழுதி வெளியிடலாம். வெளியிடப்பட்ட கதைகள் இந்தச் சாதனத்தின் முகப்பு ஊட்டத்தில் தோன்றும்.",
  "write.yourDrafts": "உங்கள் வரைவுகள்",
  "write.noDrafts":
    "இன்னும் வரைவுகள் இல்லை. நீங்கள் சேமிக்கும் கதைகள் இங்கே தோன்றும்.",

  "draft.notFoundTitle": "கதை கிடைக்கவில்லை",
  "draft.notFoundBody":
    "இந்தக் கதை இந்த உலாவியில் சேமிக்கப்படவில்லை. வரைவுகள் அவை எழுதப்பட்ட சாதனத்தில் இருக்கும்.",
  "draft.goEditor": "எடிட்டருக்குச் செல்லுங்கள்",
  "draft.savedOnDevice": "இந்தச் சாதனத்தில் சேமிக்கப்பட்டது",
  "draft.saveAria": "படிப்புப் பட்டியலில் சேமி",

  "author.storiesBy": "{name} எழுதிய கதைகள்",
  "author.writer": "Mediam.lk இல் எழுத்தாளர்.",
  "author.countOne": "{count} கதை · {minutes} நிமிட வாசிப்பு",
  "author.countMany": "{count} கதைகள் · {minutes} நிமிட வாசிப்பு",

  "tag.topic": "தலைப்பு",
  "tag.countOne": "{label} பற்றிய {count} கதை",
  "tag.countMany": "{label} பற்றிய {count} கதைகள்",
  "tag.emptyTitle": "இந்தத் தலைப்பில் இன்னும் கதைகள் இல்லை",
  "tag.emptyBody": "{label} பற்றிய முதல் கதையை எழுதுங்கள்.",

  "notifications.subtitle":
    "நீங்கள் பின்தொடரும் எழுத்தாளர்களின் புதுப்பிப்புகள் மற்றும் உங்கள் கதைகளின் செயல்பாடு.",
  "notifications.empty":
    "இன்னும் அறிவிப்புகள் இல்லை. சில எழுத்தாளர்களைப் பின்தொடருங்கள், அவர்களின் புதிய கதைகள் இங்கே தோன்றும்.",
  "notifications.findWriters": "பின்தொடர எழுத்தாளர்களைக் கண்டறியுங்கள்",
  "notifications.published": "{name} ஒரு புதிய கதையை வெளியிட்டார்",
  "notifications.claps": "உங்கள் கதைக்கு {count} கைத்தட்டல்கள் கிடைத்தன",

  "profile.signInPrompt":
    "உங்கள் கதைகள், படிப்புப் பட்டியல் மற்றும் பின்தொடர்வு செயல்பாட்டைக் காண உள்நுழையுங்கள்.",
  "profile.drafts": "வரைவுகள்",
  "profile.claps": "கைத்தட்டல்கள்",
  "profile.saved": "சேமித்தவை",
  "profile.yourStories": "உங்கள் கதைகள்",
  "profile.noStories": "நீங்கள் இன்னும் எதுவும் எழுதவில்லை.",
  "profile.startStory": "ஒரு கதையைத் தொடங்குங்கள்",
  "profile.untitled": "தலைப்பற்ற கதை",
  "profile.edit": "திருத்து",

  "auth.join": "Mediam.lk இல் சேருங்கள்.",
  "auth.joinBody":
    "சிறந்த கதைகளை உங்கள் மின்னஞ்சலில் பெற, உங்கள் முகப்பைத் தனிப்பயனாக்க, நீங்கள் விரும்பும் எழுத்தாளர்கள் மற்றும் தலைப்புகளைப் பின்தொடர கணக்கை உருவாக்குங்கள்.",
  "auth.signUpGoogle": "Google மூலம் பதிவு செய்யுங்கள்",
  "auth.signUpEmail": "மின்னஞ்சல் மூலம் பதிவு செய்யுங்கள்",
  "auth.haveAccount": "ஏற்கனவே கணக்கு உள்ளதா?",
  "auth.termsSignUp":
    "“பதிவு செய்” என்பதைக் கிளிக் செய்வதன் மூலம் Mediam.lk இன் சேவை விதிமுறைகளை ஏற்கிறீர்கள் மற்றும் Mediam.lk இன் தனியுரிமைக் கொள்கை உங்களுக்குப் பொருந்தும் என்பதை ஒப்புக்கொள்கிறீர்கள்.",
  "auth.welcomeBack": "மீண்டும் வருக.",
  "auth.signInGoogle": "Google மூலம் உள்நுழையுங்கள்",
  "auth.signInEmail": "மின்னஞ்சல் மூலம் உள்நுழையுங்கள்",
  "auth.noAccount": "கணக்கு இல்லையா?",
  "auth.createOne": "ஒன்றை உருவாக்குங்கள்",
  "auth.termsSignIn":
    "“உள்நுழை” என்பதைக் கிளிக் செய்வதன் மூலம் Mediam.lk இன் சேவை விதிமுறைகளை ஏற்கிறீர்கள் மற்றும் Mediam.lk இன் தனியுரிமைக் கொள்கை உங்களுக்குப் பொருந்தும் என்பதை ஒப்புக்கொள்கிறீர்கள்.",
  "auth.signUpEmailTitle": "மின்னஞ்சல் மூலம் பதிவு செய்யுங்கள்",
  "auth.signUpEmailBody":
    "கணக்கை உருவாக்க உங்கள் மின்னஞ்சல் முகவரியை உள்ளிடுங்கள்.",
  "auth.yourEmail": "உங்கள் மின்னஞ்சல்",
  "auth.yourPassword": "உங்கள் கடவுச்சொல்",
  "auth.continue": "தொடரவும்",
  "auth.invalidCreds": "தவறான மின்னஞ்சல் அல்லது கடவுச்சொல்",
  "auth.emailInUse": "மின்னஞ்சல் ஏற்கனவே பயன்பாட்டில் உள்ளது",
  "auth.weakPassword": "பலவீனமான கடவுச்சொல்",
  "auth.allSignUpOptions": "அனைத்து பதிவு விருப்பங்கள்",
  "auth.signInEmailTitle": "மின்னஞ்சல் மூலம் உள்நுழையுங்கள்",
  "auth.signInEmailBody":
    "உங்கள் கணக்குடன் தொடர்புடைய மின்னஞ்சல் முகவரி மற்றும் கடவுச்சொல்லை உள்ளிடுங்கள், நாங்கள் உங்களை முகப்புப் பக்கத்திற்கு அழைத்துச் செல்வோம்.",
  "auth.success": "வெற்றி",

  "share.aria": "இந்தக் கதையைப் பகிர்",
  "share.x": "X இல் பகிர்",
  "share.linkedin": "LinkedIn இல் பகிர்",
  "share.facebook": "Facebook இல் பகிர்",
  "share.email": "மின்னஞ்சல்",
  "share.copy": "இணைப்பை நகலெடு",
  "share.copied": "இணைப்பு நகலெடுக்கப்பட்டது!",
  "share.more": "மேலும் விருப்பங்கள்",

  "toc.title": "உள்ளடக்க அட்டவணை",

  "post.responses": "பதில்கள் ({count})",
  "post.translating": "கட்டுரை மொழிபெயர்க்கப்படுகிறது...",
  "post.commentPlaceholder": "உங்கள் எண்ணங்கள் என்ன...",
  "post.response": "பதில்",
  "post.sending": "அனுப்பப்படுகிறது...",
  "post.beFirst": "முதலில் பதிலளிப்பவராக இருங்கள்.",
  "post.savedLocally": "உள்ளூரில் சேமிக்கப்பட்டது",
  "post.commentSent": "உங்கள் கருத்து அனுப்பப்பட்டது!",
  "post.commentSentLocal":
    "இந்தச் சாதனத்தில் சேமிக்கப்பட்டு கீழே காட்டப்படுகிறது.",
  "post.commentSentRemote": "அனுமதிக்கப்பட்ட பிறகு கீழே தோன்றும்!",
  "post.moreFromMedium": "Mediam.lk இலிருந்து மேலும்",
  "post.fromMedium": "Mediam.lk இலிருந்து",
  "post.searchPlaceholder": "தேடு..",
  "post.shareIdeas":
    "உங்கள் கருத்துகளை மில்லியன் கணக்கான வாசகர்களுடன் பகிருங்கள்.",
  "post.followed": "பின்தொடர்கிறீர்கள்",
  "post.subscribe": "சந்தா சேர்",
  "post.yourEmail": "உங்கள் மின்னஞ்சல்",
  "post.guestReader": "விருந்தினர் வாசகர்",
  "post.communityGuidelines": "சமூக வழிகாட்டுதல்களைப் பார்",
  "post.likes": "கைத்தட்டல்கள்",
  "post.respond": "பதிலளி",
  "post.decreaseText": "எழுத்து அளவைக் குறை",
  "post.increaseText": "எழுத்து அளவை அதிகரி",
  "post.linkCopied": "இணைப்பு நகலெடுக்கப்பட்டது!",
  "post.cancel": "ரத்து செய்",
  "post.noResponses": "இந்தக் கதைக்கு இன்னும் பதில்கள் இல்லை.",
  "post.subscribeThanks": "சந்தாவிற்கு நன்றி",
  "post.subscribeDaily": "{name} இன் இடுகைகள் பற்றிய தினசரி செய்திகள் உங்களுக்கு வரும்",
  "post.subscribeHeading": "{name} வெளியிடும் ஒவ்வொரு முறையும் மின்னஞ்சல் பெறுங்கள்.",
  "post.invalidEmail": "சரியான மின்னஞ்சல் முகவரியை உள்ளிடுங்கள்.",
  "post.subscribeNote":
    "பதிவு செய்வதன் மூலம், உங்களிடம் ஏற்கனவே இல்லையெனில் Mediam.lk கணக்கு உருவாக்கப்படும். எங்கள் தனியுரிமை நடைமுறைகள் பற்றிய கூடுதல் தகவலுக்கு எங்கள் தனியுரிமைக் கொள்கையைப் பார்க்கவும்.",
  "post.moreFrom": "{name} இடமிருந்து மேலும்",

  "info.help": "உதவி",
  "info.status": "நிலை",
  "info.writers": "எழுத்தாளர்கள்",
  "info.blog": "வலைப்பதிவு",
  "info.careers": "வேலைவாய்ப்புகள்",
  "info.privacy": "தனியுரிமை",
  "info.terms": "விதிமுறைகள்",
  "info.about": "பற்றி",
  "info.knowable": "அறியக்கூடியது",
  "legacy.search": "தேடு",
  "legacy.searchPlaceholder": "Mediam.lk தேடு",
  "legacy.notWorking": "இன்னும் வேலை செய்யவில்லை",
  "legacy.almostThere": "கிட்டத்தட்ட முடிந்தது!",
  "legacy.finishAccount": "முழு Mediam.lk அனுபவத்திற்காக உங்கள் கணக்கை உருவாக்குவதை முடிக்கவும்.",
  "legacy.fullName": "உங்கள் முழுப் பெயர்",
  "legacy.fullNamePlaceholder": "முழுப் பெயர்",
  "legacy.yourEmail": "உங்கள் மின்னஞ்சல்:",
  "legacy.createAccount": "கணக்கை உருவாக்கு",
};

const ro: Record<MessageKey, string> = {
  "nav.home": "Acasă",
  "nav.following": "Urmărești",
  "nav.readingList": "Listă de lectură",
  "nav.write": "Scrie",
  "nav.search": "Caută",
  "nav.searchPlaceholder": "Caută pe Mediam.lk",
  "nav.signIn": "Conectare",
  "nav.signOut": "Deconectare",
  "nav.getStarted": "Începe",
  "nav.profile": "Profil",
  "nav.notifications": "Notificări",
  "nav.writeStory": "Scrie o poveste",
  "nav.accountMenu": "Meniul contului",
  "nav.toggleTheme": "Comută modul întunecat",
  "nav.language": "Limbă",

  "common.stories": "Povești",
  "common.story": "Poveste",
  "common.draft": "Ciornă",
  "common.published": "Publicat",
  "common.publish": "Publică",
  "common.unpublish": "Retrage publicarea",
  "common.edit": "Editează",
  "common.view": "Vezi",
  "common.delete": "Șterge",
  "common.saveDraft": "Salvează ciorna",
  "common.preview": "Previzualizare",
  "common.newStory": "Poveste nouă",
  "common.untitled": "Fără titlu",
  "common.minRead": "{count} min de citit",
  "common.follow": "Urmărește",
  "common.following": "Urmărești",
  "common.backToMedium": "Înapoi la Mediam.lk",
  "common.reader": "Cititor Mediam.lk",
  "common.local": "Local",
  "common.saveToReadingList": "Salvează în lista de lectură",
  "common.removeFromReadingList": "Elimină din lista de lectură",
  "common.clapForStory": "Aplaudă această poveste",
  "common.words": "{count} cuvinte",
  "common.loading": "Se încarcă...",

  "hero.titleRest": "este un loc pentru a scrie, a citi și a te conecta",
  "hero.subtitle":
    "Este ușor și gratuit să îți publici gândurile pe orice subiect și să te conectezi cu milioane de cititori.",
  "hero.startWriting": "Începe să scrii",
  "hero.exploreStories": "Explorează povești",

  "home.forYou": "Pentru tine",
  "home.following": "Urmărești",
  "home.trending": "În tendințe",
  "home.notFollowingTitle": "Nu urmărești încă pe nimeni",
  "home.notFollowingBody":
    "Urmărește autori pentru a vedea aici cele mai noi povești ale lor. Fiecare pagină de autor are un buton de urmărire.",
  "home.discoverAuthors": "Descoperă autori",
  "home.emptyTitle": "Încă nu este nimic aici",
  "home.emptyBody": "Scrie prima poveste sau revino curând.",
  "home.writeStory": "Scrie o poveste",
  "home.search": "Caută",
  "home.readingList": "Listă de lectură",
  "home.metaDescription":
    "O clonă Mediam.lk construită cu Next.js, Tailwind CSS și Sanity.",

  "search.title": "Caută",
  "search.placeholder": "Caută povești, oameni și subiecte",
  "search.people": "Oameni",
  "search.topics": "Subiecte",
  "search.noStories": "Nu am găsit povești pentru „{query}”",
  "search.noPeople": "Nu am găsit oameni.",
  "search.noTopics": "Nu am găsit subiecte.",
  "search.tryDifferent": "Încearcă un alt cuvânt, numele unui autor sau un subiect.",
  "search.authorOnMedium": "Autor pe Mediam.lk",

  "reading.countOne": "{count} poveste salvată pe acest dispozitiv",
  "reading.countMany": "{count} povești salvate pe acest dispozitiv",
  "reading.findMore": "Găsește mai multe povești",
  "reading.emptyTitle": "Lista ta de lectură este goală",
  "reading.emptyBody":
    "Apasă pictograma de semn de carte de pe orice poveste pentru a o salva aici mai târziu.",
  "reading.browse": "Răsfoiește poveștile",

  "following.countOne": "{count} poveste de la autorii pe care îi urmărești",
  "following.countMany": "{count} povești de la autorii pe care îi urmărești",
  "following.emptyTitle": "Urmărește autori pentru a-ți construi fluxul",
  "following.emptyBody":
    "Alege câțiva scriitori mai jos. Poveștile lor vor apărea aici și în fila Urmărești de pe pagina principală.",
  "following.authorsTitle": "Autori pe Mediam.lk",
  "following.viewProfile": "Vezi profilul și poveștile",

  "write.editStory": "Editează povestea",
  "write.words": "{words} cuvinte · {minutes} min de citit",
  "write.titlePlaceholder": "Titlu",
  "write.subtitlePlaceholder": "Scrie un subtitlu sau o scurtă descriere",
  "write.topicsLabel": "Subiecte (separate prin virgulă, maximum 3)",
  "write.topicsPlaceholder": "Next.js, React, JavaScript",
  "write.coverLabel": "Imagine de copertă",
  "write.coverPlaceholder": "https://...",
  "write.coverUpload": "Încarcă o imagine de copertă",
  "write.coverDrop": "Trage și plasează, lipește sau alege un fișier",
  "write.coverReplace": "Înlocuiește imaginea",
  "write.coverRemove": "Elimină imaginea",
  "write.coverOrUrl": "Sau lipește un URL de imagine",
  "write.coverInvalid": "Fișierul nu a putut fi folosit ca imagine.",
  "write.coverProcessing": "Se pregătește imaginea...",
  "write.coverReady": "Imaginea de copertă a fost adăugată.",
  "write.storageFull": "Browserul nu mai are spațiu pentru ciorne. Folosește o imagine mai mică sau șterge o ciornă veche.",
  "write.bodyPlaceholder":
    "Spune-ți povestea...\n\nFolosește # Titlu, ## Subtitlu, > citat, - element de listă și ``` blocuri de cod.",
  "write.noticeMissing": "Adaugă mai întâi un titlu și conținut.",
  "write.noticeSaved": "Ciorna a fost salvată pe acest dispozitiv.",
  "write.note":
    "Poveștile sunt salvate în acest browser, așa că poți scrie și publica fără un token de backend. Poveștile publicate apar în fluxul de pe pagina principală pe acest dispozitiv.",
  "write.yourDrafts": "Ciornele tale",
  "write.noDrafts":
    "Nu există ciorne încă. Poveștile salvate vor apărea aici.",

  "draft.notFoundTitle": "Povestea nu a fost găsită",
  "draft.notFoundBody":
    "Această poveste nu este salvată în acest browser. Ciornele există pe dispozitivul pe care au fost scrise.",
  "draft.goEditor": "Mergi la editor",
  "draft.savedOnDevice": "Salvat pe acest dispozitiv",
  "draft.saveAria": "Salvează în lista de lectură",

  "author.storiesBy": "Povești de {name}",
  "author.writer": "Scriitor pe Mediam.lk.",
  "author.countOne": "{count} poveste · {minutes} min de citit",
  "author.countMany": "{count} povești · {minutes} min de citit",

  "tag.topic": "Subiect",
  "tag.countOne": "{count} poveste despre {label}",
  "tag.countMany": "{count} povești despre {label}",
  "tag.emptyTitle": "Nu există încă povești în acest subiect",
  "tag.emptyBody": "Scrie prima poveste despre {label}.",

  "notifications.subtitle":
    "Actualizări de la scriitorii pe care îi urmărești și activitatea poveștilor tale.",
  "notifications.empty":
    "Nu există notificări încă. Urmărește câțiva scriitori și poveștile lor noi vor apărea aici.",
  "notifications.findWriters": "Găsește scriitori de urmărit",
  "notifications.published": "{name} a publicat o poveste nouă",
  "notifications.claps": "Povestea ta a primit {count} aplauze",

  "profile.signInPrompt":
    "Conectează-te pentru a-ți vedea poveștile, lista de lectură și activitatea de urmărire.",
  "profile.drafts": "Ciorne",
  "profile.claps": "Aplauze",
  "profile.saved": "Salvate",
  "profile.yourStories": "Poveștile tale",
  "profile.noStories": "Nu ai scris încă nimic.",
  "profile.startStory": "Începe o poveste",
  "profile.untitled": "Poveste fără titlu",
  "profile.edit": "Editează",

  "auth.join": "Alătură-te Mediam.lk.",
  "auth.joinBody":
    "Creează un cont pentru a primi povești grozave în inbox, pentru a-ți personaliza pagina principală și pentru a urmări autorii și subiectele care îți plac.",
  "auth.signUpGoogle": "Înregistrează-te cu Google",
  "auth.signUpEmail": "Înregistrează-te cu email",
  "auth.haveAccount": "Ai deja un cont?",
  "auth.termsSignUp":
    "Făcând clic pe „Înregistrează-te”, ești de acord cu Termenii de utilizare ai Mediam.lk și confirmi că Politica de confidențialitate a Mediam.lk ți se aplică.",
  "auth.welcomeBack": "Bine ai revenit.",
  "auth.signInGoogle": "Conectează-te cu Google",
  "auth.signInEmail": "Conectează-te cu email",
  "auth.noAccount": "Nu ai cont?",
  "auth.createOne": "Creează unul",
  "auth.termsSignIn":
    "Făcând clic pe „Conectează-te”, ești de acord cu Termenii de utilizare ai Mediam.lk și confirmi că Politica de confidențialitate a Mediam.lk ți se aplică.",
  "auth.signUpEmailTitle": "Înregistrează-te cu email",
  "auth.signUpEmailBody":
    "Introdu adresa de email pentru a crea un cont.",
  "auth.yourEmail": "Emailul tău",
  "auth.yourPassword": "Parola ta",
  "auth.continue": "Continuă",
  "auth.invalidCreds": "Email sau parolă invalidă",
  "auth.emailInUse": "Emailul este deja folosit",
  "auth.weakPassword": "Parolă slabă",
  "auth.allSignUpOptions": "Toate opțiunile de înregistrare",
  "auth.signInEmailTitle": "Conectează-te cu email",
  "auth.signInEmailBody":
    "Introdu adresa de email și parola asociate contului tău și te vom trimite direct la pagina principală.",
  "auth.success": "Reușit",

  "share.aria": "Distribuie această poveste",
  "share.x": "Distribuie pe X",
  "share.linkedin": "Distribuie pe LinkedIn",
  "share.facebook": "Distribuie pe Facebook",
  "share.email": "Email",
  "share.copy": "Copiază linkul",
  "share.copied": "Link copiat!",
  "share.more": "Mai multe opțiuni",

  "toc.title": "Cuprins",

  "post.responses": "Răspunsuri ({count})",
  "post.translating": "Se traduce articolul...",
  "post.commentPlaceholder": "care sunt gândurile tale...",
  "post.response": "Răspunde",
  "post.sending": "Se trimite...",
  "post.beFirst": "Fii primul care răspunde.",
  "post.savedLocally": "Salvat local",
  "post.commentSent": "Comentariul tău a fost trimis!",
  "post.commentSentLocal": "Salvat pe acest dispozitiv și afișat mai jos.",
  "post.commentSentRemote": "După aprobare va apărea mai jos!",
  "post.moreFromMedium": "Mai mult de pe Mediam.lk",
  "post.fromMedium": "De pe Mediam.lk",
  "post.searchPlaceholder": "Caută..",
  "post.shareIdeas":
    "Împărtășește-ți ideile cu milioane de cititori.",
  "post.followed": "Urmărești",
  "post.subscribe": "Abonează-te",
  "post.yourEmail": "Emailul tău",
  "post.guestReader": "Cititor invitat",
  "post.communityGuidelines": "Vezi regulile comunității",
  "post.likes": "Aplauze",
  "post.respond": "Răspunde",
  "post.decreaseText": "Micșorează textul",
  "post.increaseText": "Mărește textul",
  "post.linkCopied": "Link copiat!",
  "post.cancel": "Anulează",
  "post.noResponses": "Nu există încă răspunsuri pentru această poveste.",
  "post.subscribeThanks": "mulțumim pentru abonare",
  "post.subscribeDaily": "Vei primi zilnic noutăți despre postările lui {name}",
  "post.subscribeHeading": "Primește un email ori de câte ori {name} publică.",
  "post.invalidEmail": "Introdu o adresă de email validă.",
  "post.subscribeNote":
    "Prin înregistrare, vei crea un cont Mediam.lk dacă nu ai deja unul. Consultă Politica de confidențialitate pentru mai multe informații despre practicile noastre de confidențialitate.",
  "post.moreFrom": "mai mult de la {name}",

  "info.help": "Ajutor",
  "info.status": "Stare",
  "info.writers": "Scriitori",
  "info.blog": "Blog",
  "info.careers": "Cariere",
  "info.privacy": "Confidențialitate",
  "info.terms": "Termeni",
  "info.about": "Despre",
  "info.knowable": "Knowable",
  "legacy.search": "Caută",
  "legacy.searchPlaceholder": "Caută pe Mediam.lk",
  "legacy.notWorking": "Nu funcționează încă",
  "legacy.almostThere": "Aproape gata!",
  "legacy.finishAccount": "Termină crearea contului pentru experiența Mediam.lk completă.",
  "legacy.fullName": "Numele tău complet",
  "legacy.fullNamePlaceholder": "Nume complet",
  "legacy.yourEmail": "Emailul tău:",
  "legacy.createAccount": "Creează cont",
};

const messages: Record<Locale, Record<MessageKey, string>> = {
  en,
  si,
  ta,
  ro,
};

interface I18nValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, values?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nValue>({
  locale: "en",
  setLocale: () => undefined,
  t: (key) => en[key as MessageKey] || key,
});

function detectLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && stored in messages) return stored as Locale;
  } catch {
    return "en";
  }
  const browser = window.navigator.language.slice(0, 2).toLowerCase();
  if (browser === "si" || browser === "ta" || browser === "ro") return browser;
  return "en";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    setLocaleState(detectLocale());
  }, []);

  useEffect(() => {
    document.documentElement.lang =
      LOCALES.find((item) => item.code === locale)?.htmlLang || "en";
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      return;
    }
  }, []);

  const t = useCallback(
    (key: string, values?: Record<string, string | number>) => {
      let text =
        messages[locale]?.[key as MessageKey] ||
        infoContent[locale]?.[key] ||
        en[key as MessageKey] ||
        key;
      if (values) {
        Object.entries(values).forEach(([name, value]) => {
          text = text.replace(new RegExp(`\\{${name}\\}`, "g"), String(value));
        });
      }
      return text;
    },
    [locale]
  );

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
