import type { Metadata } from "next";
import {
  InstaEmbroidLink,
  PictureConverterTiles,
  StitchConverterTiles,
} from "../components/instaembroid-tiles";

export const metadata: Metadata = {
  title: "Embroidery File Converters: JPG to PES, DST, JEF and more | Image Tools",
  description:
    "Every embroidery converter in one place: turn a JPG, PNG or SVG into PES, JEF, DST, EXP, VP3 or XXX, or convert between machine embroidery formats, with InstaEmbroid.",
};

export default function EmbroideryConvertersPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-4 pt-16 sm:pt-20">
      <section className="flex flex-col gap-4">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">Embroidery converters</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Turn a picture into a machine embroidery file, or move a design between Brother, Janome, Bernina, Singer,
          Husqvarna Viking, Pfaff and commercial machines. These converters run on our sister site <InstaEmbroidLink />{" "}
          and open in a new tab.
        </p>
      </section>

      <section aria-labelledby="picture-converters" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 id="picture-converters" className="text-2xl font-semibold tracking-tight">
            Picture to embroidery file
          </h2>
          <p className="text-muted-foreground">Auto-digitize a photo, logo or drawing into stitches your machine can sew.</p>
        </div>
        <PictureConverterTiles />
      </section>

      <section aria-labelledby="stitch-converters" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 id="stitch-converters" className="text-2xl font-semibold tracking-tight">
            Embroidery file converters
          </h2>
          <p className="text-muted-foreground">
            Pick the format you have, then the format your machine reads.
          </p>
        </div>
        <StitchConverterTiles />
      </section>
    </main>
  );
}
