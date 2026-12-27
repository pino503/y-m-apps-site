// node --test tests/netafuri.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { editions } from "../src/netafuri/editions.js";

const file = (name) => readFileSync(new URL("../public/" + name, import.meta.url));
const player = file("games/netafuri/index.html").toString("utf8");
const text = (value) => [value].flat().join("");
const keys = (value, path = "") => Object.entries(value).flatMap(([name, item]) => {
  const next = path + "." + name;
  if (typeof item === "string" || Array.isArray(item)) {
    assert.ok(text(item).trim(), next);
    return [next];
  }
  return keys(item, next);
});

test("every caption option has exactly one introduction", () => {
  const codes = [...player.match(/const tongueName=\{([^}]+)\}/)[1].matchAll(/'?([\w-]+)'?:'([^']+)'/g)];
  assert.deepEqual(editions.map(({ lang, name }) => [lang, name]), codes.map(([, code, label]) => [code, label]));
  assert.equal(new Set(editions.map((e) => e.href)).size, editions.length);
  assert.equal(editions[0].href, "/works/netafuri");
});

for (const { lang, copy, tail } of editions) {
  test(lang + " has a full script and its own phone, examples and sharing card", () => {
    assert.deepEqual(keys(copy).sort(), keys(editions[0].copy).sort());
    assert.equal(copy.title, copy.name + " | Y.M Apps");
    assert.deepEqual(copy.whisper, copy.end.last);
    assert.equal(copy.peek.seen.length, 3);
    assert.equal(copy.ear.text.length, 2);
    assert.equal(copy.facts.shots.length, 3);
    assert.equal(copy.facts.list.length, editions[0].copy.facts.list.length);
    const strings = JSON.stringify(copy);
    assert.doesNotMatch(strings, /undefined|�/);
    if (lang !== "ja") assert.doesNotMatch(strings, /[ぁ-ゖァ-ヺ]/);
    for (const name of ["t-phone", "w-phone", ...copy.facts.shots.map(([name]) => name)]) {
      const image = file("assets/netafuri/" + name + tail + ".webp");
      assert.equal(image.toString("ascii", 8, 12), "WEBP");
      assert.ok(image.length > 5000);
    }
    const card = file("assets/netafuri/share" + tail + ".jpg");
    assert.equal(card.readUInt16BE(), 0xffd8);
  });
}

test("all packs belong to the player build and can be decoded independently", () => {
  const packs = JSON.parse(player.match(/const packs=(\[.*\]);/)[1]);
  assert.doesNotMatch(player, /window\.testNight=|let roving=true;/);
  const files = new Set();
  for (const [name, n, entries] of packs) {
    assert.match(name, /^[a-f0-9]{20}\.bin$/);
    const bytes = file("games/netafuri/" + name);
    assert.equal(bytes.length, n);
    assert.equal(createHash("sha256").update(bytes).digest("hex").slice(0, 20) + ".bin", name);
    assert.equal(gunzipSync(bytes).length, entries.reduce((total, [, size]) => total + size, 0));
    for (const [id] of entries) {
      assert.ok(!files.has(id), id);
      files.add(id);
    }
  }
  assert.ok(files.has("night.wasm"));
  assert.ok(files.has("guest/found.mp3"));
});
