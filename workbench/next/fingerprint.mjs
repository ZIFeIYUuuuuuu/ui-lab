import { transformStyleAttribute } from "lightningcss";
import { hash } from "./host.mjs";

// Compare the effective declarations after composition. Names, ordering, and
// shorthand color spelling are not distinct designs.
function canonical(key, value) {
  if (key.startsWith("--uil-")) return value;
  try {
    const parsed = transformStyleAttribute({
      code: Buffer.from(key + ":" + value),
      minify: true,
    });
    return parsed.code.toString();
  } catch {
    return value.trim();
  }
}
function fields(rules) {
  const values = new Map();
  for (const rule of rules) {
    for (const [key, value] of Object.entries(rule.style)) {
      values.set(
        JSON.stringify([rule.selector, rule.tail || "", rule.media || "", key]),
        canonical(key, value),
      );
    }
  }
  return values;
}
function fingerprint(values) {
  return hash(
    JSON.stringify([...values].sort(([a], [b]) => a.localeCompare(b))),
  );
}
function distance(one, two) {
  let count = 0;
  for (const key of new Set([...one.keys(), ...two.keys()])) {
    if (one.get(key) === two.get(key)) continue;
    // A different registered interaction is a behavioral difference on its own.
    if (key.includes('"--uil-interaction"')) return 2;
    if (++count >= 2) return count;
  }
  return count;
}
function scope(options) {
  return JSON.stringify([
    [...(options.locks ?? [])].sort(),
    (options.regions ?? []).map((region) => region.selector).sort(),
  ]);
}
export function previousVersions(board, project, source, opts) {
  const key = scope(opts);
  return board.versions.filter(
    (old) =>
      old.source === source &&
      old.revision === project.revision &&
      old.route === project.pathname &&
      old.parent === opts.parent &&
      old.target.selector === opts.target.selector &&
      scope(old) === key,
  );
}
export function drawFilter(board, project, source, opts, parent) {
  const history = new Map(),
    blocked = new Set(),
    batch = [],
    events = [];
  if (opts.amount) blocked.add(fingerprint(fields(parent.rules)));
  if (["local", "codex"].includes(source)) {
    for (const old of previousVersions(board, project, source, opts)) {
      const key = fingerprint(fields(old.rules));
      if (
        opts.exclude?.includes(old.batch) ||
        board.archived?.includes(old.batch)
      )
        blocked.add(key);
      else if (!history.has(key)) history.set(key, old);
    }
  }
  return {
    events,
    inspect(rules, index) {
      const values = fields(rules),
        key = fingerprint(values);
      const event = { index, fingerprint: key };
      events.push(event);
      if (blocked.has(key)) {
        event.reason = "与起点、已排除的历史或本批重复";
        return false;
      }
      blocked.add(key);
      if (history.has(key)) {
        event.reason = "复用已有版本";
        event.reused = history.get(key).id;
        return history.get(key);
      }
      if (
        source === "codex" &&
        batch.some((entry) => distance(values, entry) < 2)
      ) {
        event.reason = "同批有效声明差异少于两项";
        return false;
      }
      batch.push(values);
      event.accepted = true;
      return true;
    },
  };
}
