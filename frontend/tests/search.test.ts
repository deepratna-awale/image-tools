import { test } from "node:test";
import assert from "node:assert/strict";
import { popularSuggestions, searchSite } from "../lib/search";

/** What people type, and the page that must come first */
const FIRST_RESULT: [query: string, href: string][] = [
  ["make picture smaller", "/resize-convert"],
  ["jpg to png", "/convert/jpg-to-png"],
  ["iphone photo", "/convert/heic-to-jpg"],
  ["remove bg", "/bg-remover"],
  ["blurry photo", "/upscaler"],
  ["hide faces", "/face-blur"],
  ["copy text from picture", "/image-to-text"],
  ["bakground remover", "/bg-remover"],
];

for (const [query, href] of FIRST_RESULT) {
  test(`"${query}" finds ${href} first`, () => {
    assert.equal(searchSite(query)[0]?.href, href);
  });
}

test("word order doesn't matter", () => {
  assert.equal(searchSite("remover background")[0]?.href, "/bg-remover");
  assert.equal(searchSite("smaller picture make")[0]?.href, "/resize-convert");
});

test("upper case and punctuation don't matter", () => {
  assert.equal(searchSite("  JPG → PNG!! ")[0]?.href, "/convert/jpg-to-png");
});

test("the direction of a conversion counts", () => {
  assert.equal(searchSite("png to jpg")[0]?.href, "/convert/png-to-jpg");
  assert.equal(searchSite("jpeg to webp")[0]?.href, "/convert/jpg-to-webp");
});

test("a half-typed word still matches", () => {
  assert.equal(searchSite("upsca")[0]?.href, "/upscaler");
});

test("finds the embroidery converters page", () => {
  assert.equal(searchSite("embroidery")[0]?.href, "/embroidery-converters");
  assert.equal(searchSite("jpg to pes")[0]?.href, "/embroidery-converters");
});

test("nothing matches gibberish, and popular tools are there to suggest", () => {
  assert.deepEqual(searchSite("qwxzv plorf"), []);
  const popular = popularSuggestions();
  assert.ok(popular.length >= 3);
  assert.ok(popular.every((item) => item.href.startsWith("/")));
});

test("an empty search returns nothing", () => {
  assert.deepEqual(searchSite("   "), []);
});

test("results never repeat a page and respect the limit", () => {
  const results = searchSite("png", 5);
  assert.equal(results.length, 5);
  assert.equal(new Set(results.map((r) => r.href)).size, 5);
});
