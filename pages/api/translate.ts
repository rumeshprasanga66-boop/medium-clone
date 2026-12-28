import type { NextApiRequest, NextApiResponse } from "next";

const ALLOWED = new Set(["si", "ta", "ro"]);
const ENDPOINT = "https://clients5.google.com/translate_a/t";
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const CACHE_VERSION = "v31";

// Keep proper nouns readable and turn stiff written Sinhala into everyday spoken Sinhala.
const SI_FORMALIZE: [string, string][] = [
  // Proper nouns and brand names stay in English.
  ["මධ්‍යම මෘදුකාංග", "middleware"],
  ["මිඩ්ල්වෙයාර්", "middleware"],
  ["ප්‍රතික්‍රියා", "React"],
  ["බාබෙල්ට", "Babel"],
  ["බාබෙල්", "Babel"],
  ["රස්ට්", "Rust"],
  ["ස්කයිපැක්", "Skypack"],

  // Common technical words stay in English; less common terms use standard Sinhala.
  ["කාර්යයන්", "tasks"],
  ["මෙතරම් වේගවත් ඇයි", "මෙතරම් වේගවත් වන්නේ ඇයි"],
  ["මගේ නම ඔසාමා ඩයිමාල්ලා සහ මම", "මගේ නම Osama Daimallah වන අතර මම"],
  ["කනිෂ්ඨ ස්වයං උගත්", "තරුණ ස්වයං ඉගෙනුම්"],
  ["සංවර්ධකයෙක්", "සංවර්ධකයෙකු"],
  ["වෙබ් සංවර්ධකයෙකු.", "වෙබ් සංවර්ධකයෙකු වෙමි."],
  ["භාවිතා කිරීමට", "භාවිත කිරීමට"],
  ["සතුටු වෙමි", "සතුටක් ලබමි"],
  ["මම කියන්නම්", "මම පැහැදිලි කරමි"],
  ["compilation කිරීම", "compile කිරීම"],
  ["පෝස්ට් එක", "post එක"],
  ["පෝස්ට්", "post"],
  ["කියලා", "යැයි"],
  ["nextjs", "Next.js"],
  ["Nextjs", "Next.js"],
  ["පිටු පදනම් වූ මාර්ගගත කිරීම", "page-based routing"],
  ["පිටු පදනම් වූ මාර්ගගත කිරීම්", "page-based routing"],
  ["මාර්ගගත කිරීම්", "routing"],
  ["හැඹිලියේ", "cache"],
  ["හැඹිලිගත", "cached"],
  ["ක්‍රියාත්මක කිරීමේ", "execution"],
  ["ක්‍රියාත්මක කිරීම", "execution"],
  ["පිටු පදනම් වූ", "page-based"],
  ["දෙමුහුන් පිටු", "hybrid pages"],
  ["ස්ථිතික ගොනු සේවය", "static file serving"],
  ["පාරිසරික විචල්‍යයන්", "environment variables"],
  ["රූප ප්‍රශස්තකරණය", "image optimization"],
  ["විශිෂ්ට ලියකියවිලි", "great documentation"],
  ["විශ්ලේෂණ", "analytics"],
  ["ජාත්‍යන්තරකරණය", "i18n"],
  ["ලියකියවිලි", "documentation"],
  ["Edge කාර්යයන්", "Edge Functions"],
  ["ගොනුවක්", "file එකක්"],
  ["ප්‍රවාහය", "streaming"],
  ["සේවාදායකය", "server"],
  ["සේවාදායක", "server"],
  ["විදැහුම්කරණ", "rendering"],
  ["රාජ්‍ය විරහිත", "stateless"],
  ["රාජ්ය විරහිත", "stateless"],
  ["සංවර්ධන හිතකාමීත්වය", "developer-friendliness"],
  ["මාර්ගගත ක්‍රියාවට නැංවීමයි", "routing implementation"],
  ["පාරිභෝගිකයින්", "customers"],
  ["සත්කාරක", "hosting"],
  ["යුගල ක්‍රමලේඛන", "pair programming"],
  ["නිෂ්පාදන සමාලෝචනයක්", "product review එකක්"],
  ["ආරාධනා කරන්න", "invite කරන්න"],
  ["ප්‍රියතම", "favorite"],
  ["පරීක්ෂා කළ හැක", "test කළ හැක"],
  ["කැප නොකර", "commit නොකර"],
  ["සවිබල ගැන්වීම", "power කිරීම"],
  ["උපකල්පනය", "assume"],
  ["මතභේදාත්මක", "controversial"],
  ["මතවාදී", "opinionated"],
  ["නම්‍යශීලී", "flexible"],
  ["සුක්කානම් රෝදය", "steering wheel"],
  ["ඇදහිය නොහැකි", "incredible"],
  ["කාර්යය", "task"],
  ["කේතීකරණය", "coding"],
  ["කේතය", "code"],
  ["කේත", "code"],
  ["කෘතිම බුද්ධිය", "AI"],
  ["පළ කිරීම්", "posts"],
  ["පළ කිරීමක්", "post එකක්"],
  ["ලිපියක්", "post එකක්"],
  ["කාර්යයක්", "task එකක්"],
  ["කේතයක්", "code එකක්"],
  ["සම්පාදකයක්", "compiler එකක්"],
  ["සම්පාදකය", "compiler"],
  ["සම්පාදනයේ", "compilation"],
  ["සම්පාදනය", "compilation"],
  ["සංවර්ධකයින්", "developers"],
  ["සංවර්ධක", "developer"],
  ["ස්වදේශීය", "native"],
  ["මෙවලම්", "tools"],
  ["විග්‍රහ කිරීම", "parsing"],
  ["ගැළපුම්", "compatibility"],
  ["පළ කිරීම", "post"],
  ["ලිපි", "posts"],
  ["ලිපිය", "post"],
  ["ගොනු", "files"],
  ["ගොනුව", "file"],
  ["පිටු", "pages"],
  ["පිටුව", "page"],
  ["පැකේජ", "package"],
  ["මොඩියුල", "module"],
  ["පුස්තකාල", "libraries"],
  ["පුස්තකාලය", "library"],
  ["අනුවාද", "versions"],
  ["අනුවාදය", "version"],
  ["දත්ත", "data"],
  ["වසම්", "domains"],
  ["වසම", "domain"],
  ["පරිශීලකයින්", "users"],
  ["පරිශීලකයා", "user"],
  ["පරිශීලක", "user"],
  ["කණ්ඩායම", "team"],
  ["ව්‍යාපෘති", "projects"],
  ["ව්‍යාපෘතිය", "project"],
  ["සැසිය", "session"],
  ["ඉල්ලීම", "request"],
  ["ප්‍රතිචාරය", "response"],
  ["ප්‍රතිචාර", "response"],
  ["ශ්‍රිතයක්", "function"],
  ["ශ්‍රිතය", "function"],
  ["ශ්‍රිත", "function"],
  ["දෝෂ", "error"],
  ["පණිවිඩ", "notification"],
  ["මධ්‍යම මෘදුකාංගයක්", "middleware"],
  ["මධ්යම මෘදුකාංගයක්", "middleware"],
  ["මධ්යම මෘදුකාංග", "middleware"],
  ["ශෛලීගත සංරචක", "styled-components"],
  ["චිත්තවේගයන්", "emotion"],
  ["ස්පීඩි වෙබ් සම්පාදකය", "Speedy Web Compiler"],
  ["එජ් පරිගණනය", "edge computing"],
  ["සේවා පැත්ත", "server-side"],
  ["මනසෙහි කාර්ය සාධනය", "performance"],
  ["අයදුම්පත", "app"],
  ["ආයාත කිරීම", "import"],
  ["කාර්ය ප්‍රවාහයන්", "workflows"],
  ["ආයාත සඳහා", "imports සඳහා"],
  ["ආයාත කර", "import කර"],
  ["හැඟීම්", "emotion"],
  ["ප්‍රවාහනය", "streaming"],
  ["Reactවේ", "React හි"],
  ["ප්‍රතික්‍රියාවේ", "React හි"],
  ["ප්‍රතික්‍රියාව", "React"],
  ["මධ්‍යම සාමාජිකයෙක්", "Mediam.lk සාමාජිකයෙක්"],
  ["මාධ්‍යය", "Mediam.lk"],
  ["නියමයි", "විශිෂ්ටයි"],
  ["කෙලින්ම", "සෘජුවම"],
  ["එක් අයෙකු වීමෙන්", "සාමාජිකයෙකු වීමෙන්"],
  ["සහාය දෙන්න", "සහාය ලබා දෙන්න"],
  ["මධ්‍යම සාමාජික", "Mediam.lk සාමාජික"],
  ["URL ආයාත ඒවා", "URL import ඒවා"],
  ["URL ආයාත විශේෂාංගය", "URL import විශේෂාංගය"],
  ["කුමක් වෙයිද", "කුමක් සිදුවේද"],
  ["පත් වෙනවාද", "පත් වේද"],
  ["වෙනවාද", "වේද"],
  ["ඔබ යන්න හොඳයි", "ඔබට ඉදිරියට යා හැක"],
  ["තල්ලු කළ හැකිය", "push කළ හැකිය"],
  ["සෙල්ලම් කළ හැක", "පරීක්ෂා කළ හැක"],
  ["සිසිල්", "ආකර්ෂණීය"],
  ["අගුලු දමා", "අගුළු දමා"],
  ["ඇති Babel වඩා", "Babel ට වඩා"],
  ["18n", "i18n"],
  ["සේවාදායක පැත්තේ", "server-side"],
  ["විදැහුම්කරණය", "rendering"],
  ["සංරචක", "components"],
  ["හැඹිලිය", "cache"],
  ["හැඹිලි", "cache"],
  ["වින්‍යාසය", "config"],
  ["වින්‍යාස", "config"],
  ["ආයාත කිරීම්", "imports"],
  ["මාර්ගගත කිරීම", "routing"],
  ["කාර්ය සාධනය", "performance"],
  ["නිකුතුව", "release"],
  ["ගොඩනැගීමක්", "build"],
  ["ගොඩනැගීම", "build"],
  ["යෙදුම්", "apps"],
  ["යෙදුම", "app"],
  ["වේදිකාව", "platform"],
  ["සත්කාරකත්වය", "hosting"],
  ["කාර්ය ප්‍රවාහය", "workflow"],
  ["සමගාමීත්වය", "concurrency"],
  ["පර්යේෂණාත්මක", "experimental"],
  ["සංවර්ධක-හිතකාමී", "developer-friendly"],
  ["වියුක්ත කිරීම්", "abstractions"],
  ["උපයෝගීතාව", "utility"],
  ["ගණනය කිරීම", "computation"],
  ["රාජ්‍ය විරහිත", "stateless"],
  ["ජීවන චක්‍ර ක්‍රම", "lifecycle methods"],
  ["බ්‍රවුසර-පමණි", "browser-only"],
  ["ගුඩීස්", "goodies"],
  ["ධජයක්", "flag"],
  ["සැසියක්", "session"],
  ["හුවමාරුව", "tradeoff"],
  ["යටිතල පහසුකම්", "infrastructure"],
  ["බොට් ආරක්ෂාව", "bot protection"],
  ["ලොග් කිරීම", "logging"],
  ["සත්‍යාපනය", "authentication"],
  ["සත්‍යාපන", "authentication"],
  ["විෂය පථය", "scope"],
  ["රචනා කරන්න", "compose"],

  // Convert any spoken forms into formal written Sinhala.
  ["කරන්න පුළුවන්", "කළ හැකිය"],
  ["බලන්න පුළුවන්", "දැකිය හැක"],
  ["ඕන නෑ", "අවශ්‍ය නොවේ"],
  ["ඔයාගේ", "ඔබගේ"],
  ["ඔයාට", "ඔබට"],
  ["ඔයාව", "ඔබව"],
  ["ඔයා", "ඔබ"],
  ["අපිට", "අපට"],
  ["අපේ", "අපගේ"],
  ["වුණා", "විය"],
  ["වුණු", "වූ"],
  ["වෙනවා", "වේ"],
  ["වෙයි", "වනු ඇත"],
  ["තියෙනවා", "ඇත"],
  ["තියෙයි", "පවතිනු ඇත"],
  ["පුළුවන්", "හැකිය"],
  ["බැහැ", "නොහැක"],
  ["නෑ", "නැත"],
  ["ඒත්", "නමුත්"],
  ["ඉඳන්", "සිට"],
  ["පස්සේ", "පසු"],
  ["වෙනකන්", "දක්වා"],
  ["කොට", "විට"],
  ["කොහොමද", "කෙසේද"],
  ["මොකක්ද", "කුමක්ද"],
  ["මේක", "මෙය"],
  ["ඒක", "එය"],
  ["මේ", "මෙම"],
  ["ඒ", "එම"],
  ["කියන්නේ", "යනු"],
  ["විතරයි", "පමණක්"],
  ["නෙවෙයි", "නොවේ"],
  ["එක්ක", "සමඟ"],
  ["ගැන", "පිළිබඳව"],
  ["විදිහට", "ලෙස"],
  ["කරන්න ඕන", "කළ යුතුය"],
  ["ඕන", "අවශ්‍ය"],
  ["ලැබෙනවා", "ලැබේ"],
  ["දෙනවා", "ලබා දෙයි"],
  ["හදලා", "නිර්මාණය කර"],
  ["හැදුවා", "නිර්මාණය කරන ලදී"],
  ["කළා", "සිදු කළේය"],
  ["දුන්නා", "ලබා දුන්නේය"],
];

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceWholeWord(text: string, from: string, to: string) {
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}\\p{M}\\u200C\\u200D])${escapeRegExp(from)}(?![\\p{L}\\p{N}\\p{M}\\u200C\\u200D])`,
    "gu"
  );
  return text.replace(pattern, to);
}

function replacePhrase(text: string, from: string, to: string) {
  return replaceWholeWord(text.normalize("NFC"), from.normalize("NFC"), to);
}

const SI_FORMALIZE_SORTED = [...SI_FORMALIZE].sort(
  (a, b) => b[0].length - a[0].length
);

function adaptSinhala(text: string) {
  return SI_FORMALIZE_SORTED.reduce(
    (value, [from, to]) => replacePhrase(value, from, to),
    text.normalize("NFC")
  )
    .replace(/පුළුවන්[\u200C\u200D]?[ිය](?=\s|$|[.,;:!?])/g, "හැකිය")
    .replace(/\s*\(([^)]+)\)\s*\(\1\)/g, " ($1)")
    .replace(/buildක්/g, "build එකක්")
    .replace(/releaseක්/g, "release එකක්");
}

const cache = new Map<string, string>();


function chunkTexts(texts: string[]) {
  const chunks: string[][] = [];
  let current: string[] = [];
  let chars = 0;

  for (const text of texts) {
    const size = text.length + 8;
    if (current.length && (chars + size > 900 || current.length >= 4)) {
      chunks.push(current);
      current = [];
      chars = 0;
    }
    current.push(text);
    chars += size;
  }
  if (current.length) chunks.push(current);
  return chunks;
}

async function requestChunk(texts: string[], target: string) {
  const params = new URLSearchParams();
  params.set("client", "dict-chrome-ex");
  params.set("sl", "en");
  params.set("tl", target);
  texts.forEach((text) => params.append("q", text));

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(`${ENDPOINT}?${params.toString()}`, {
      headers: {
        "User-Agent": USER_AGENT,
        "Accept-Language": "en-US,en;q=0.9",
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Translation request failed (${response.status})`);
    }
    const data = await response.json();
    if (!Array.isArray(data) || data.length !== texts.length) {
      throw new Error("Unexpected translation response");
    }
    return data.map((item: unknown) =>
      Array.isArray(item) ? String(item[0] ?? "") : String(item ?? "")
    );
  } finally {
    clearTimeout(timeout);
  }
}

function needsRetry(source: string, translated: string) {
  const sourceText = source.trim();
  const translatedText = translated.trim();
  return (
    !translatedText ||
    (sourceText.split(/\s+/).length >= 2 &&
      translatedText.toLowerCase() === sourceText.toLowerCase())
  );
}

async function translateChunk(texts: string[], target: string) {
  let result: string[];
  try {
    result = await requestChunk(texts, target);
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 500));
    result = await requestChunk(texts, target);
  }

  for (let index = 0; index < texts.length; index += 1) {
    if (!needsRetry(texts[index], result[index])) continue;
    try {
      const [single] = await requestChunk([texts[index]], target);
      if (single) result[index] = single;
    } catch {
      result[index] = texts[index];
    }
  }

  return result;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { texts, target } = req.body || {};
  if (!Array.isArray(texts) || typeof target !== "string" || !ALLOWED.has(target)) {
    return res.status(400).json({ error: "Invalid translation request" });
  }

  const source = texts.map((text) => (typeof text === "string" ? text : ""));
  const missing = Array.from(
    new Set(
      source.filter(
        (text) =>
          text.trim() && !cache.has(`${CACHE_VERSION}:${target}:${text}`)
      )
    )
  );

  try {
    for (const chunk of chunkTexts(missing)) {
      const translated = await translateChunk(chunk, target);
      chunk.forEach((text, index) => {
        const output = translated[index] || text;
        cache.set(
          `${CACHE_VERSION}:${target}:${text}`,
          target === "si" ? adaptSinhala(output) : output
        );
      });
    }
    return res.status(200).json({
      translations: source.map(
        (text) => cache.get(`${CACHE_VERSION}:${target}:${text}`) || text
      ),
    });
  } catch (error) {
    console.error("Translation failed", error);
    return res.status(502).json({ error: "Translation service unavailable" });
  }
}
