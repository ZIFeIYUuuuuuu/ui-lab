import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const checkout = process.argv[2];
assert(checkout, "Pass a bilalgursen/liquid-glass checkout.");
const read = (file) => readFileSync(file, "utf8");
const registry = JSON.parse(read("components/registry.json"));
const components = registry.items.filter((row) => row.id.split("/")[1].startsWith("lg-"));
const shared = "components/_shared/liquid-glass";
const revision = JSON.parse(read(components[0].manifest))
  .source.upstreamUrl.split("/blob/")[1]
  .split("/")[0];
const original = (file) =>
  execFileSync("git", ["-C", checkout, "show", revision + ":" + file], { encoding: "utf8" });
const source = "src/components/liquid-glass/";
const helpers = readdirSync(shared);
for (const file of helpers) {
  const actual = read(path.join(shared, file));
  const upstream = original(file === "LICENSE" ? file : source + file);
  assert(actual === upstream, "Shared source differs: " + file);
}
for (const row of components) {
  const item = JSON.parse(read(row.manifest));
  const directory = path.dirname(row.manifest);
  const entry = item.files.entry;
  const upstream = original(source + entry);
  assert(item.source.upstreamUrl.endsWith(revision + "/" + source + entry));
  assert(read(path.join(directory, "LICENSE")) === original("LICENSE"));
  const expected = upstream.replace(/(from ['"])\.\//g, "$1../../_shared/liquid-glass/");
  assert(read(path.join(directory, entry)) === expected, "Entry differs: " + entry);
  const demo = item.source.notes.match(/src\/docs\/demos\/[a-z-]+\.tsx/);
  if (demo) {
    const reference = original(demo[0])
      .replaceAll("@/components/liquid-glass/" + entry.slice(0, -4), "./" + entry.slice(0, -4))
      .replaceAll("@/components/liquid-glass/", "../../_shared/liquid-glass/");
    assert(read(path.join(directory, "preview.tsx")) === reference, "Preview differs: " + demo[0]);
  }
}
console.log(
  "Liquid Glass UI: " +
    components.length +
    " components and " +
    helpers.length +
    " shared files verified.",
);
