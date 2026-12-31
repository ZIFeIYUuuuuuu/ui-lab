import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const directory = process.argv[2];
assert(directory, "Pass a TechSquidTV/Analog-UI checkout.");
const revision = "fa43e94200342ad3d9108479a5f545bd6433f6ad";
const folder = "components/_shared/analog-ui";
const files = readdirSync(folder, { recursive: true, withFileTypes: true });
let checked = 0;
for (const entry of files) {
  if (!entry.isFile() || ["stage.tsx", "stage.css"].includes(entry.name)) continue;
  const file = path.join(entry.parentPath, entry.name);
  const relative = path.relative(folder, file);
  const upstream = relative === "LICENSE" ? relative : "packages/analog-ui/src/" + relative;
  const original = execFileSync("git", ["-C", directory, "show", revision + ":" + upstream]);
  let expected = original;
  if (relative === "theme.css") {
    expected = Buffer.from(
      original.toString().replace("@import 'tailwindcss';", "@import 'tailwindcss' source(none);"),
    );
  }
  if (entry.name === "WheelSelect.tsx") {
    const source = original.toString();
    const start = source.indexOf("    useWheelInput(");
    const end = source.indexOf("    return (\n      <div", start);
    assert(start > 0 && end > start);
    expected = Buffer.from(
      source.slice(0, start) +
        source.slice(start, end).replaceAll("activeIndex", "currentPhysicalIndex") +
        source.slice(end),
    );
  }
  assert(readFileSync(file).equals(expected), relative + " differs");
  checked++;
}
assert(checked > 0);
console.log("Analog UI: " + checked + " shared sources, texture and license verified.");
