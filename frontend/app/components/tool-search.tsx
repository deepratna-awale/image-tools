"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { popularSuggestions, searchSite, type SearchResult } from "@/lib/search";

interface ToolSearchProps {
  /** "hero": results drop down over the page. "panel": results sit under the box, for the search dialog. */
  variant?: "hero" | "panel";
  autoFocus?: boolean;
  /** Called after a result is chosen or Escape is pressed, so a dialog can close */
  onDone?: () => void;
  className?: string;
}

/** A search box for every tool and converter, usable with the keyboard alone */
export function ToolSearch({ variant = "hero", autoFocus, onDone, className }: ToolSearchProps) {
  const router = useRouter();
  const id = useId();
  const listId = `${id}-results`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(variant === "panel");
  const [active, setActive] = useState(0);

  const trimmed = query.trim();
  const results = useMemo(() => searchSite(trimmed), [trimmed]);
  const noMatches = trimmed !== "" && results.length === 0;
  const shown = trimmed && !noMatches ? results : popularSuggestions();
  const expanded = open && shown.length > 0;

  useEffect(() => setActive(0), [trimmed]);

  function choose(result: SearchResult | undefined) {
    if (!result) return;
    setOpen(variant === "panel");
    setQuery("");
    onDone?.();
    router.push(result.href);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + shown.length) % shown.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (expanded) choose(shown[active]);
    } else if (event.key === "Escape") {
      // A search input clears itself on Escape; take over so one press does one thing
      event.preventDefault();
      if (variant === "panel") onDone?.();
      else if (query) setQuery("");
      else setOpen(false);
    }
  }

  const heading = noMatches ? (
    <>
      Nothing matches <span className="font-medium text-foreground">&ldquo;{trimmed}&rdquo;</span>. Try one of these:
    </>
  ) : trimmed ? null : (
    "Popular tools"
  );

  return (
    <div
      className={cn("relative w-full", className)}
      onBlur={(event) => {
        if (variant === "hero" && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-label="Search tools and converters"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={expanded ? `${id}-option-${active}` : undefined}
          autoFocus={autoFocus}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder={variant === "hero" ? "Try “jpg to png” or “remove bg”" : "Search tools and converters"}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-13 w-full rounded-xl border border-border bg-card pr-11 pl-12 text-base text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground/80 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/25 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {expanded && (
        <div
          // Keep focus in the box while a result is clicked, so the list doesn't close first
          onMouseDown={(event) => event.preventDefault()}
          className={cn(
            "flex flex-col overflow-hidden rounded-xl border border-border bg-popover text-left text-popover-foreground",
            variant === "hero" ? "absolute inset-x-0 top-full z-30 mt-2 shadow-lg" : "mt-3",
          )}
        >
          {heading && <p className="px-4 pt-3 pb-1 text-sm text-muted-foreground">{heading}</p>}
          <ul
            id={listId}
            role="listbox"
            aria-label={trimmed && !noMatches ? "Search results" : "Popular tools"}
            className="max-h-[min(26rem,60vh)] overflow-y-auto p-1.5"
          >
            {shown.map((result, i) => {
              const Icon = result.icon;
              return (
                <li key={result.href} id={`${id}-option-${i}`} role="option" aria-selected={i === active}>
                  <Link
                    href={result.href}
                    tabIndex={-1}
                    onMouseMove={() => setActive(i)}
                    onClick={(event) => {
                      event.preventDefault();
                      choose(result);
                    }}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5",
                      i === active && "bg-accent text-accent-foreground",
                    )}
                  >
                    <Icon className="size-5 shrink-0 text-primary" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="truncate font-medium">{result.title}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">{result.group}</span>
                      </span>
                      <span className="truncate text-sm text-muted-foreground">{result.description}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {trimmed ? (noMatches ? "No matches. Showing popular tools." : `${results.length} results`) : ""}
      </p>
    </div>
  );
}

/** The navbar's search button. Opens a search dialog; "/" or Ctrl+K (⌘K on a Mac) opens it too. */
export function SearchDialogButton() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = target?.closest("input, textarea, select, [contenteditable='true']");
      const shortcut = (event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing);
      if (shortcut && !dialogRef.current?.open) {
        event.preventDefault();
        show();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function show() {
    dialogRef.current?.showModal();
    setOpen(true);
  }

  function close() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label="Search tools"
        aria-keyshortcuts="/ Control+K Meta+K"
        className="flex h-9 items-center gap-2 rounded-full border border-border bg-background/60 px-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none sm:px-3"
      >
        <Search className="size-4" />
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden rounded border border-border px-1.5 font-sans text-[11px] xl:inline">/</kbd>
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Search tools"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="m-0 mx-auto mt-[8vh] w-[calc(100%-2rem)] max-w-xl overflow-visible bg-transparent p-0 backdrop:bg-black/40 backdrop:backdrop-blur-sm"
      >
        {open && (
          <div className="rounded-2xl border border-border bg-background p-3 shadow-xl">
            <ToolSearch variant="panel" autoFocus onDone={close} />
            <p className="hidden px-1 pt-3 text-xs text-muted-foreground sm:block">
              ↑ ↓ to move, Enter to open, Esc to close
            </p>
          </div>
        )}
      </dialog>
    </>
  );
}
