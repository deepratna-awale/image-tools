// Site search: finds tools, "X to Y" converters and the embroidery page from loose, misspelled queries.
// Runs in the browser with no dependencies; the index is built once from TOOLS, CONVERSIONS and EMBROIDERY_PAGE.
import { type LucideIcon, Repeat, Spool } from "lucide-react";
import { CATEGORIES, TOOLS } from "./tools";
import { CONVERSIONS, POPULAR } from "./conversions";
import { EMBROIDERY_PAGE, STITCH_FORMATS } from "./instaembroid";

export interface SearchResult {
  href: string;
  title: string;
  description: string;
  /** Shown beside the title, such as the tool's section */
  group: string;
  icon: LucideIcon;
}

/** Words that carry no meaning in a search like "how to convert a jpg to png" */
const STOP_WORDS = new Set(
  "a an the to into from of for in on my me i it and or with your you is at as by how can do want need please some this that online free tool tools app".split(
    " ",
  ),
);

/** Different words for the same thing. Applied before stemming. */
const SYNONYMS: Record<string, string> = {
  picture: "image",
  pictures: "image",
  pic: "image",
  pics: "image",
  photo: "image",
  photos: "image",
  photograph: "image",
  img: "image",
  images: "image",
  bg: "background",
  backdrop: "background",
  jpeg: "jpg",
  jfif: "jpg",
  heif: "heic",
  tif: "tiff",
  colour: "color",
  colours: "color",
  colourise: "colorize",
  colorise: "colorize",
  anonymise: "anonymize",
  blurry: "unblur",
  blurred: "unblur",
  unblurred: "unblur",
  delete: "remove",
  rid: "remove",
  bigger: "enlarge",
  larger: "enlarge",
};

/** Turns a word into a rough root, so remove, remover and removal all match */
function stem(word: string) {
  if (word.length <= 3 || /\d/.test(word)) return word;
  let w = word;
  if (w.endsWith("ies") && w.length > 4) w = `${w.slice(0, -3)}y`;
  else if (w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us")) w = w.slice(0, -1);
  for (const suffix of ["ing", "er", "al", "ed", "e", "y"]) {
    if (w.endsWith(suffix) && w.length - suffix.length >= 3) {
      w = w.slice(0, -suffix.length);
      break;
    }
  }
  // "blurr" -> "blur", "bigg" -> "big"
  if (w.length > 3 && w.at(-1) === w.at(-2) && !"aeiou".includes(w.at(-1)!)) w = w.slice(0, -1);
  return w;
}

/** Lower case, accents and punctuation removed, stop words dropped, synonyms and stems applied */
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((word) => word && !STOP_WORDS.has(word))
    .map((word) => stem(SYNONYMS[word] ?? word));
}

/** Damerau-Levenshtein distance (adjacent swaps count as one edit), giving up past `max` */
function editDistance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const rows = [...Array(a.length + 1)].map((_, i) => [i, ...Array(b.length).fill(0)] as number[]);
  for (let j = 1; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let best = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, rows[i - 2][j - 2] + 1);
      rows[i][j] = d;
      best = Math.min(best, d);
    }
    if (best > max) return max + 1;
  }
  return rows[a.length][b.length];
}

/** How well a query word matches a word in the index, from 0 to 1 */
function wordMatch(query: string, word: string) {
  if (query === word) return 1;
  if (query.length >= 2 && word.startsWith(query)) return 0.75;
  if (query.length >= 4 && word.length >= 4) {
    const allowed = query.length >= 8 ? 2 : 1;
    if (editDistance(query, word, allowed) <= allowed) return 0.6;
  }
  return 0;
}

interface Entry extends SearchResult {
  /** Word lists, each with a weight: the name counts most, then tags, then the description */
  fields: { words: string[]; weight: number }[];
  /** For converters, the [from, to] formats */
  formats?: [string, string];
  /** Lower comes first when scores tie: tools, then the embroidery page, then popular converters */
  popularity: number;
}

/** Share of query words that must match: both of two words, two of three */
const MIN_COVERAGE = 0.6;
const NAME = 3;
const TAG = 2;
const TEXT = 1;
/** Every query word found inside one name or tag, such as "remove bg" */
const PHRASE_BONUS = 3;
/** The query names both formats of a converter, in order */
const FORMAT_PAIR_BONUS = 20;
/** The query names an embroidery format */
const STITCH_BONUS = 10;

const STITCH_IDS = new Set(STITCH_FORMATS.map(({ id }) => id));
const FORMAT_IDS = new Set([...CONVERSIONS.flatMap(({ from, to }) => [from.id, to.id]), ...STITCH_IDS]);

let index: Entry[] | null = null;

function buildIndex(): Entry[] {
  const categoryName = Object.fromEntries(CATEGORIES.map(({ id, name }) => [id, name]));
  const tools: Entry[] = TOOLS.filter((tool) => !tool.comingSoon).map((tool, i) => ({
    href: tool.href,
    title: tool.name,
    description: tool.description,
    group: categoryName[tool.category],
    icon: tool.icon,
    fields: [
      { words: tokenize(tool.name), weight: NAME },
      ...(tool.tags ?? []).map((tag) => ({ words: tokenize(tag), weight: TAG })),
      { words: tokenize(tool.description), weight: TEXT },
    ],
    popularity: i,
  }));

  const converters: Entry[] = CONVERSIONS.map(({ slug, from, to }) => {
    const popular = POPULAR.indexOf(slug);
    return {
      href: `/convert/${slug}`,
      title: `${from.label} to ${to.label}`,
      description: `Convert ${from.label} images to ${to.label} in your browser.`,
      group: "Converter",
      icon: Repeat,
      fields: [
        // Format ids, not labels: "JPEG XL" would otherwise match every search for jpg
        { words: tokenize(`${from.id} ${to.id} converter`), weight: NAME },
        ...(from.tags ?? []).map((tag) => ({ words: tokenize(tag), weight: TAG })),
        { words: tokenize(`convert ${from.about}`), weight: TEXT },
      ],
      formats: [from.id, to.id],
      popularity: popular === -1 ? 1000 : 100 + popular,
    };
  });

  const embroidery: Entry = {
    href: EMBROIDERY_PAGE.href,
    title: EMBROIDERY_PAGE.name,
    description: EMBROIDERY_PAGE.description,
    group: "Embroidery",
    icon: Spool,
    fields: [
      { words: tokenize(EMBROIDERY_PAGE.name), weight: NAME },
      ...EMBROIDERY_PAGE.tags.map((tag) => ({ words: tokenize(tag), weight: TAG })),
      { words: tokenize(EMBROIDERY_PAGE.description), weight: TEXT },
    ],
    popularity: 500,
  };

  return [...tools, embroidery, ...converters];
}

function score(entry: Entry, query: string[], formats: string[]) {
  let total = 0;
  let matched = 0;
  for (const q of query) {
    let best = 0;
    for (const { words, weight } of entry.fields) {
      for (const word of words) best = Math.max(best, weight * wordMatch(q, word));
    }
    if (best > 0) matched++;
    total += best;
  }
  const coverage = matched / query.length;
  if (coverage < MIN_COVERAGE) return 0;
  total *= coverage;

  const phrase =
    query.length > 1 &&
    entry.fields.some(
      ({ words, weight }) => weight >= TAG && query.every((q) => words.some((word) => wordMatch(q, word) > 0)),
    );
  if (phrase) total += PHRASE_BONUS;

  if (entry.formats && formats.length >= 2 && entry.formats[0] === formats[0] && entry.formats[1] === formats[1]) {
    total += FORMAT_PAIR_BONUS;
  }
  if (entry.href === EMBROIDERY_PAGE.href && formats.some((format) => STITCH_IDS.has(format))) total += STITCH_BONUS;
  return total;
}

/** The best matches for a query, best first. Empty when nothing matches well enough. */
export function searchSite(text: string, limit = 8): SearchResult[] {
  const query = tokenize(text);
  if (query.length === 0) return [];
  index ??= buildIndex();
  const formats = query.filter((word) => FORMAT_IDS.has(word));
  return index
    .map((entry) => ({ entry, score: score(entry, query, formats) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.entry.popularity - b.entry.popularity)
    .slice(0, limit)
    .map(({ entry }) => ({
      href: entry.href,
      title: entry.title,
      description: entry.description,
      group: entry.group,
      icon: entry.icon,
    }));
}

const SUGGESTED = ["/bg-remover", "/resize-convert", "/convert/heic-to-jpg", "/upscaler", "/image-to-text", "/images-to-pdf"];

/** Shown when a search finds nothing, and before anything is typed */
export function popularSuggestions(): SearchResult[] {
  index ??= buildIndex();
  return SUGGESTED.map((href) => index!.find((entry) => entry.href === href)).flatMap((entry) =>
    entry
      ? [{ href: entry.href, title: entry.title, description: entry.description, group: entry.group, icon: entry.icon }]
      : [],
  );
}
