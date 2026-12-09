import fs from "node:fs";

const registryFile = "components/registry.json";
const registry = JSON.parse(fs.readFileSync(registryFile, "utf8"));
const known = new Set(registry.items.map(row => row.manifest ?? row));
const featured = !process.argv.includes("--unfeatured");
const manifests = fs.globSync("components/*/*/component.json").sort();
let added = 0;
for (const manifest of manifests) {
  if (manifest.startsWith("components/_shared/") || known.has(manifest)) continue;
  const { id } = JSON.parse(fs.readFileSync(manifest, "utf8"));
  registry.items.push({ id, manifest, featured });
  added++;
}
if (added) fs.writeFileSync(registryFile, JSON.stringify(registry, null, 2) + "\n");
console.log(`Added ${added} components.`);
