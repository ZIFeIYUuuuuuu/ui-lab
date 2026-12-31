import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const checkout = process.argv[2];
assert(checkout, "Pass the path of a local kyh/uicapsule checkout.");
const read = (file) => readFileSync(file, "utf8");
const { items } = JSON.parse(read("components/registry.json"));
const sources = items.filter((item) => item.id.split("/")[1].startsWith("uc-"));
let modules = 0;
for (const { manifest } of sources) {
  const { source, files } = JSON.parse(read(manifest));
  const [revision, directory] = source.upstreamUrl.split("/blob/")[1].split("/references/");
  const upstream = (file) =>
    execFileSync("git", ["-C", checkout, "show", revision + ":" + file], { encoding: "utf8" });
  const here = (file) => read(path.join(path.dirname(manifest), file));
  assert(here("LICENSE") === upstream("LICENSE"), manifest + ": license differs");
  for (const file of [files.entry, ...files.files]) {
    if (!/\.(tsx?|css)$/.test(file) || file === "fonts.css") continue;
    if (directory.startsWith("scratch-gift-card/") && file === "preview.tsx") continue;
    const original = upstream(path.posix.join("references", path.posix.dirname(directory), file));
    const local = original.replace(/https:\/\/fonts\.googleapis\.com\/css2\?[^"']+/g, "./fonts.css");
    assert.equal(here(file) === local, true, manifest + ": source mismatch for " + file);
    modules++;
  }
}
assert(sources.length);
console.log(
  sources.length + " UICapsule licenses and " + modules + " source files match after local URL mapping.",
);
