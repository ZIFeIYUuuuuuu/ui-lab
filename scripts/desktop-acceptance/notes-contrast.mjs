import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const folder = process.argv[2];
const decision = process.argv.includes("--decision");
const measurement = JSON.parse(
  fs.readFileSync(path.join(folder, decision ? "result.json" : "hashes.json")),
);
const measuredColor = decision
  ? measurement.tune.computed[1]
  : measurement.appliedStyle[0][2];
const cssInk = measuredColor.match(/\d+/g).map(Number);
const luminance = (rgb) =>
  rgb.reduce((sum, n, i) => {
    const x = n / 255;
    return (
      sum +
      [0.2126, 0.7152, 0.0722][i] *
        (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
    );
  }, 0);
const results = [];
for (const name of fs
  .readdirSync(folder + "/verified")
  .filter((file) => file.endsWith(".png"))) {
  const width = Number(name.split("-")[0]);
  const bytes = execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      folder + "/verified/" + name,
      "-pix_fmt",
      "rgb24",
      "-f",
      "rawvideo",
      "-",
    ],
    { maxBuffer: 9e6 },
  );
  const pixel = (x, y) =>
    Array.from(bytes.subarray((y * width + x) * 3, (y * width + x) * 3 + 3));
  const samples = [];
  const counts = new Map();
  for (let x = width - 205; x < width - 32; x++) {
    for (const y of [22, 54]) samples.push(pixel(x, y));
    for (let y = 25; y < 51; y++) {
      const color = pixel(x, y);
      if (luminance(color) < 0.2) {
        const key = color.join(",");
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
  }
  const [key, inkPixels] = [...counts].sort((a, b) => b[1] - a[1])[0];
  const ink = key.split(",").map(Number);
  const ratios = samples.map(
    (rgb) => (luminance(rgb) + 0.05) / (luminance(ink) + 0.05),
  );
  const item = {
    name,
    cssInk,
    ink,
    inkPixels,
    sampleRows: [22, 54],
    samples: samples.length,
    min: Math.min(...ratios),
    max: Math.max(...ratios),
  };
  console.log(item);
  assert.ok(inkPixels > 0 && item.min > 4.5);
  results.push(item);
}
assert.equal(results.length, 4);
fs.writeFileSync(
  folder + "/gradient-check.json",
  JSON.stringify(results, null, 2),
);
