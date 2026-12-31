import { readFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const directory = process.argv[2];
if (!directory) throw new Error("Supply a directory with Emoji 16 and CLDR data.");
const load = (name) => readFileSync(join(directory, name), "utf8");
const annotations = ["en", "zh"].map(
  (language) => JSON.parse(load("annotations-" + language + ".json")).annotations.annotations,
);
const groups = new Map();
const byIdentifier = new Map();
const tones = /[\u{1F3FB}-\u{1F3FF}]/gu;
const plain = (value) => value.replaceAll("\uFE0F", "");
let group;
const variants = [];
for (const line of load("emoji-test-16.txt").split(/\r?\n/)) {
  if (line.startsWith("# group: ")) {
    group = line.slice(9);
    continue;
  }
  const found = line.match(/; fully-qualified\s+# (\S+) E[0-9.]+ (.+)$/u);
  if (!found) continue;
  const [, glyph, name] = found;
  if (glyph.match(tones)) {
    variants.push(glyph);
    continue;
  }
  const id = plain(glyph);
  const keywords = new Set();
  for (const locale of annotations) {
    const names = locale[id] || locale[glyph];
    for (const word of [...(names?.default ?? []), ...(names?.tts ?? [])])
      if (!name.includes(word)) keywords.add(word);
  }
  const row = [glyph, name, [...keywords].join(" ")];
  if (!groups.has(group)) groups.set(group, []);
  groups.get(group).push(row);
  byIdentifier.set(id, row);
}
for (const glyph of variants) {
  const colors = glyph.match(tones);
  if (new Set(colors).size !== 1) continue;
  const data = byIdentifier.get(plain(glyph.replace(tones, "")));
  if (!data) continue;
  const index = colors[0].codePointAt(0) - 0x1f3fb;
  data[3] ??= Array(5).fill(null);
  data[3][index] = glyph;
}
assert.equal(groups.size, 9);
assert.equal(byIdentifier.size, 1906);
const output = [...groups].map(
  ([name, values]) =>
    "  " +
    JSON.stringify(name) +
    ": [\n" +
    values.map((item) => "    " + JSON.stringify(item)).join(",\n") +
    "\n  ]",
);
process.stdout.write("{\n" + output.join(",\n") + "\n}\n");
