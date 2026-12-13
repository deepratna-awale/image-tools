import Link from "next/link";
import { toolGroups } from "@/lib/tools";
import { Logo } from "./navbar";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border/60 bg-background/60 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 md:flex-row md:justify-between">
        <div className="flex max-w-xs flex-col gap-3">
          <Logo />
          <p className="text-sm text-muted-foreground">
            Free image tools that work in your browser. No sign-up required.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 xl:grid-cols-6 xl:gap-10">
          {toolGroups().map(({ id, name, tools }) => (
            <div key={id} className="flex flex-col gap-3">
              <span className="text-sm font-medium">{name}</span>
              <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                {tools.map(({ href, name }) => (
                  <li key={href}>
                    <Link href={href} className="transition-colors hover:text-foreground">
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-border/60 py-4 text-xs text-muted-foreground">
        <span>© {new Date().getFullYear()} Image Tools</span>
        <Link href="/api-keys" className="transition-colors hover:text-foreground">
          API
        </Link>
        <Link href="/privacy" className="transition-colors hover:text-foreground">
          Privacy
        </Link>
        <Link href="/terms" className="transition-colors hover:text-foreground">
          Terms
        </Link>
        <a href="https://github.com/deepratna-awale/image-tools" className="transition-colors hover:text-foreground">
          GitHub
        </a>
        <Link href="/embroidery-converters" className="transition-colors hover:text-foreground">
          Embroidery converters
        </Link>
        <a href="https://instaembroid.com" target="_blank" rel="noopener" className="transition-colors hover:text-foreground">
          InstaEmbroid
        </a>
      </div>
    </footer>
  );
}
