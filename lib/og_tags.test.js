import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { discordTags, isDiscordbot } from "./og_tags.js";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("drops og:video tags and sets website type", () => {
  const out = discordTags(html);
  assert.doesNotMatch(out, /og:video/);
  assert.match(out, /property="og:type" content="website"/);
});

test("swaps og:image and twitter:image to the animated file", () => {
  const out = discordTags(html);
  assert.match(out, /property="og:image" content="https:\/\/[^"]+\/dist\/card\.webp"/);
  assert.match(out, /name="twitter:image" content="https:\/\/[^"]+\/dist\/card\.webp"/);
  assert.match(discordTags(html, { image: "card.avif" }), /og:image" content="[^"]+card\.avif"/);
});

test("keeps other tags and is idempotent", () => {
  const out = discordTags(html);
  assert.match(out, /og:image:width" content="1200"/);
  assert.match(out, /og:title/);
  assert.equal(discordTags(out), out);
});

test("leaves unrelated HTML untouched", () => {
  const plain = "<html><body>hi</body></html>";
  assert.equal(discordTags(plain), plain);
});

test("rejects unknown image names", () => {
  assert.throws(() => discordTags(html, { image: "evil.js" }));
});

test("detects Discordbot UA only", () => {
  assert.ok(isDiscordbot("Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)"));
  assert.ok(!isDiscordbot("Mozilla/5.0 (Macintosh) Applebot"));
  assert.ok(!isDiscordbot(null));
});
