import catalog from "virtual:fieldnotes-catalog";

export const entries = catalog.filter((entry) => entry.manifestPath);
export const entriesById = new Map(entries.map((entry) => [entry.id, entry]));
const manifests = import.meta.glob("/knowledge/**/manifest.json", { import: "default" });

export function loadManifest(id) {
  const entry = entriesById.get(id);
  return entry ? manifests["/" + entry.manifestPath]() : Promise.resolve(null);
}

export async function loadText(path, signal) {
  const response = await fetch("/" + path + (import.meta.env.DEV ? "?fieldnotes-source" : ""), { signal });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.text();
}
