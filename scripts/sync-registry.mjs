import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { pathToFileURL } from "node:url";

const registryFile = "components/registry.json";

function directories(parent) {
  return fs.readdirSync(parent, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name !== "_shared")
    .map(entry => entry.name)
    .sort();
}

// Use the same inventory for sync and validation. Let I/O errors abort the
// scan so an unreadable subtree cannot be mistaken for deleted components.
function scanManifests(errors) {
  const manifests = new Map();
  const pathsById = new Map();
  for (const category of directories("components")) {
    for (const slug of directories(`components/${category}`)) {
      const dir = `components/${category}/${slug}`;
      const file = fs.readdirSync(dir, { withFileTypes: true }).find(f => f.name === "component.json");
      if (!file) continue;
      const manifest = `${dir}/component.json`;
      if (!file.isFile()) {
        errors.push(`${manifest}: expected a regular file`);
        continue;
      }
      const source = fs.readFileSync(manifest, "utf8");
      let item;
      try {
        item = JSON.parse(source);
      } catch (error) {
        errors.push(`${manifest}: ${error.message}`);
        continue;
      }
      const id = item?.id;
      if (typeof id !== "string" || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(id)) {
        errors.push(`${manifest}: invalid component id ${JSON.stringify(id)}`);
        continue;
      }
      if (pathsById.has(id)) {
        errors.push(`Duplicate component id "${id}": ${pathsById.get(id)} and ${manifest}`);
      }
      if (id !== `${category}/${slug}`) {
        errors.push(`${manifest}: id/path mismatch, got "${id}", expected "${category}/${slug}"`);
      }
      manifests.set(manifest, item);
      pathsById.set(id, manifest);
    }
  }
  return { manifests, pathsById };
}

export function inspectRegistry(registry, featured = true) {
  const errors = [];
  const drift = [];
  const { manifests, pathsById } = scanManifests(errors);
  const items = [];
  const rowIds = new Set();
  const rowPaths = new Set();
  const matched = new Set();
  if (!Array.isArray(registry?.items)) {
    errors.push(`${registryFile}: items must be an array`);
    return { errors, drift, items, manifests };
  }

  for (const [index, row] of registry.items.entries()) {
    if (
      !row || typeof row !== "object" || Array.isArray(row) ||
      typeof row.id !== "string" || !row.id.trim() ||
      typeof row.manifest !== "string" || !row.manifest.trim() ||
      typeof row.featured !== "boolean"
    ) {
      errors.push(`${registryFile} items[${index}]: expected { id: string, manifest: string, featured: boolean }`);
      continue;
    }
    if (rowIds.has(row.id)) errors.push(`Duplicate registry id: ${row.id}`);
    if (rowPaths.has(row.manifest)) errors.push(`Duplicate registry manifest: ${row.manifest}`);
    rowIds.add(row.id);
    rowPaths.add(row.manifest);

    // Repair a single outdated field only when the other uniquely identifies
    // the component. Never guess which record should retain a featured flag.
    const byId = pathsById.get(row.id);
    const byPath = manifests.get(row.manifest);
    if (byId && byPath && byId !== row.manifest) {
      errors.push(`Conflicting id/path: "${row.id}" belongs to ${byId}, but ${row.manifest} declares "${byPath.id}"`);
      continue;
    }
    if (!byId && !byPath) {
      drift.push(`Stale registry entry: ${row.id} (${row.manifest})`);
      continue;
    }
    const manifest = byId ?? row.manifest;
    const { id } = manifests.get(manifest);
    if (matched.has(manifest)) errors.push(`Multiple registry rows resolve to "${id}"`);
    matched.add(manifest);
    if (id !== row.id || manifest !== row.manifest) {
      drift.push(`Registry id/path mismatch: ${row.id} (${row.manifest}) -> ${id} (${manifest})`);
    }
    items.push({ ...row, id, manifest });
  }
  for (const [manifest, { id }] of manifests) {
    if (matched.has(manifest)) continue;
    drift.push(`Unregistered component: ${manifest}`);
    items.push({ id, manifest, featured });
  }
  return { errors, drift, items, manifests };
}

function writeRegistry(registry, original) {
  const temporary = `${registryFile}.${randomUUID()}.tmp`;
  const fd = fs.openSync(temporary, "wx");
  try {
    try {
      fs.writeFileSync(fd, JSON.stringify(registry, null, 2) + "\n");
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    if (fs.readFileSync(registryFile, "utf8") !== original) {
      throw new Error(`${registryFile} changed during sync. Run again.`);
    }
    fs.renameSync(temporary, registryFile);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}

function main(args) {
  if (args.some(arg => !["--check", "--unfeatured"].includes(arg))) {
    throw new Error("Usage: node scripts/sync-registry.mjs [--check] [--unfeatured]");
  }
  const original = fs.readFileSync(registryFile, "utf8");
  const registry = JSON.parse(original);
  const { errors, drift, items } = inspectRegistry(registry, !args.includes("--unfeatured"));
  if (errors.length || (args.includes("--check") && drift.length)) {
    for (const message of [...errors, ...drift]) console.error(message);
    process.exitCode = 1;
    return;
  }
  if (drift.length) {
    writeRegistry({ ...registry, items }, original);
    for (const message of drift) console.log(`Resolved: ${message}`);
  }
  console.log(`Component registry in sync: ${items.length} components, ${drift.length} changes.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}
