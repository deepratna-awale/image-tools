export const INSTAEMBROID_URL = "https://instaembroid.com";

export interface StitchFormat {
  id: string;
  /** Machines that read this format */
  machines: string;
}

export const STITCH_FORMATS: StitchFormat[] = [
  { id: "pes", machines: "Brother, Baby Lock" },
  { id: "jef", machines: "Janome" },
  { id: "dst", machines: "Tajima and commercial machines" },
  { id: "exp", machines: "Bernina, Melco" },
  { id: "vp3", machines: "Husqvarna Viking, Pfaff" },
  { id: "xxx", machines: "Singer" },
  { id: "sew", machines: "Older Janome" },
  { id: "hus", machines: "Older Husqvarna Viking" },
  { id: "pec", machines: "Older Brother" },
];

/** Formats InstaEmbroid can write. Older formats are read-only. */
const OUTPUT_FORMATS = ["pes", "jef", "dst", "exp", "vp3", "xxx"];

export interface PictureConverter {
  from: string;
  to: string;
  machines: string;
}

export const PICTURE_CONVERTERS: PictureConverter[] = [
  { from: "jpg", to: "pes", machines: "Brother" },
  { from: "jpg", to: "jef", machines: "Janome" },
  { from: "jpg", to: "dst", machines: "commercial machines" },
  { from: "jpg", to: "exp", machines: "Bernina" },
  { from: "jpg", to: "vp3", machines: "Husqvarna Viking and Pfaff" },
  { from: "jpg", to: "xxx", machines: "Singer" },
  { from: "png", to: "pes", machines: "Brother" },
  { from: "svg", to: "pes", machines: "Brother" },
];

export function converterUrl(from: string, to: string) {
  return `${INSTAEMBROID_URL}/convert/${from}-to-${to}`;
}

export function stitchTargets(from: string) {
  return OUTPUT_FORMATS.filter((to) => to !== from);
}

/** The Embroidery Converters hub page. It isn't a tool, so it's listed here for search. */
export const EMBROIDERY_PAGE = {
  href: "/embroidery-converters",
  name: "Embroidery Converters",
  description: "JPG to PES, DST to JEF and 50+ more picture and stitch file conversions for embroidery machines.",
  tags: [
    "embroidery",
    "stitch",
    "sewing machine",
    "digitize",
    "embroidery file",
    ...STITCH_FORMATS.map(({ id }) => id),
    ...new Set(STITCH_FORMATS.flatMap(({ machines }) => machines.toLowerCase().split(/,\s*|\s+and\s+/))),
  ],
};
