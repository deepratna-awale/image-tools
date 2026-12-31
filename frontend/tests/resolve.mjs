import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = new URL("../", import.meta.url);

export async function resolve(specifier, context, next) {
  let target = specifier;
  if (target.startsWith("@/")) target = new URL(target.slice(2), root).href;
  const local = target.startsWith(".") || target.startsWith("file:");
  if (local && !/\.[cm]?[jt]sx?$/.test(target)) {
    const base = new URL(target, context.parentURL);
    for (const ext of [".ts", ".tsx", "/index.ts"]) {
      const candidate = fileURLToPath(base) + ext;
      if (existsSync(candidate)) return next(pathToFileURL(candidate).href, context);
    }
  }
  return next(target, context);
}
