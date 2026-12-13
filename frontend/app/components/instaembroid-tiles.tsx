import { ArrowRight, ExternalLink } from "lucide-react";
import {
  INSTAEMBROID_URL,
  PICTURE_CONVERTERS,
  STITCH_FORMATS,
  converterUrl,
  stitchTargets,
} from "@/lib/instaembroid";
import { cn } from "@/lib/utils";

const tileClass =
  "group flex flex-col overflow-hidden rounded-2xl border border-dashed border-border bg-card/80 shadow-sm backdrop-blur transition duration-300 hover:border-primary/50";

const linkTileClass = cn(
  tileClass,
  "hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
);

const faceClass =
  "relative flex aspect-square flex-col items-center justify-center gap-2 overflow-hidden bg-gradient-to-br from-rose-500/15 via-violet-500/15 to-sky-500/15";

function ExternalBadge() {
  return (
    <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-medium shadow">
      instaembroid.com
      <ExternalLink className="size-3" />
    </span>
  );
}

function FormatPair({ from, to }: { from: string; to: string }) {
  return (
    <span className="flex items-center gap-2 font-mono text-2xl font-semibold tracking-tight sm:text-3xl">
      {from.toUpperCase()}
      <ArrowRight className="size-5 text-primary sm:size-6" />
      {to.toUpperCase()}
    </span>
  );
}

/** Link-out tiles for the embroidery converters on InstaEmbroid, shown under Convert on the home page */
export default function InstaEmbroidTiles() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold tracking-tight">Embroidery converters</h3>
        <p className="text-muted-foreground">
          Turn pictures into machine embroidery files, or switch a design between machine formats, on our sister site{" "}
          <a
            href={INSTAEMBROID_URL}
            target="_blank"
            rel="noopener"
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
          >
            InstaEmbroid
          </a>
          .
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
        {PICTURE_CONVERTERS.map(({ from, to, machines }) => (
          <a
            key={`${from}-${to}`}
            href={converterUrl(from, to)}
            target="_blank"
            rel="noopener"
            className={linkTileClass}
          >
            <div className={faceClass}>
              <ExternalBadge />
              <FormatPair from={from} to={to} />
              <span className="px-4 text-center text-xs text-muted-foreground">Picture to embroidery file</span>
            </div>
            <div className="flex flex-1 flex-col gap-1.5 p-4">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold leading-tight sm:text-base">
                  {from.toUpperCase()} to {to.toUpperCase()}
                </h4>
                <ExternalLink className="ml-auto hidden size-4 shrink-0 text-muted-foreground transition group-hover:text-primary sm:block" />
              </div>
              <p className="hidden text-sm leading-snug text-muted-foreground sm:line-clamp-2">
                Auto-digitize a {from.toUpperCase()} into a {to.toUpperCase()} file for {machines}.
              </p>
            </div>
          </a>
        ))}

        {STITCH_FORMATS.map(({ id, machines }) => (
          <div key={id} className={tileClass}>
            <div className={faceClass}>
              <ExternalBadge />
              <span className="font-mono text-4xl font-semibold tracking-tight">{id.toUpperCase()}</span>
              <span className="px-4 text-center text-xs text-muted-foreground">{machines}</span>
            </div>
            <div className="flex flex-1 flex-col gap-2.5 p-4">
              <h4 className="text-sm font-semibold leading-tight sm:text-base">{id.toUpperCase()} converter</h4>
              <ul className="flex flex-wrap gap-1.5">
                {stitchTargets(id).map((to) => (
                  <li key={to}>
                    <a
                      href={converterUrl(id, to)}
                      target="_blank"
                      rel="noopener"
                      aria-label={`Convert ${id.toUpperCase()} to ${to.toUpperCase()} on InstaEmbroid`}
                      className="inline-flex rounded-full border border-border/70 px-2.5 py-0.5 text-xs font-medium transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      to {to.toUpperCase()}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
