import audits from "../../../../knowledge/component-libraries/discovery/source-audits.json" with { type: "json" };
import { normalizeComponentType } from "../relationships.ts";
import type { Adapter, Entry } from "../adapters/spec.ts";
import type { DiscoveryItem, SourceAudit } from "./catalog.ts";

const records = audits as SourceAudit[];
export type Provenance = Pick<DiscoveryItem, "documentationUrl" | "sourcePath"> & { slug: string };

function taxonomy(item: Provenance) {
  const { slug, documentationUrl } = item;
  const type = normalizeComponentType(slug, "");
  const categories: Record<string, string> = {
    "command-menu": "search", "navigation-menu": "navigation", "context-menu": "menu", "dropdown-menu": "menu",
    "hover-card": "popover", "checkbox-group": "selection", "radio-group": "selection", "toggle-group": "selection",
    "progress-bar": "feedback", popover: "popover", badge: "data-display", button: "button", card: "card",
    drawer: "drawer", dialog: "dialog", tooltip: "tooltip", switch: "selection", checkbox: "selection",
    accordion: "disclosure", tabs: "tabs", slider: "range", carousel: "scroll", table: "data-display",
    chart: "data-display", calendar: "date", toast: "toast", input: "input", textarea: "input", select: "selection",
  };
  const category = categories[type] ?? (
    (documentationUrl.includes("/text-animations/") || /text|headline|heading|typography|typewriter|font/.test(slug))
      ? "text"
      : /\/backgrounds\/|^(?:background|bg)-|grid|particle|pattern|aurora|light-rays|dither/.test(slug + " " + documentationUrl)
        ? "decoration"
        : /^(?:form|field|otp|label|meter)|number-field|combobox/.test(slug) ? "input"
          : /nav|breadcrumb|pagination|sidebar|menu|dock/.test(slug) ? "navigation"
            : /scroll|marquee|wheel/.test(slug) ? "scroll"
              : (documentationUrl.includes("/animations/") || /animate|cursor|motion|morph|trail|magnet|^tilt$/.test(slug)) ? "animation"
                : /layout|panel|separator|group|aspect-ratio/.test(slug) ? "layout"
                  : /progress|loading|spinner|skeleton|empty/.test(slug) ? "feedback" : "data-display"
  );
  const traits = [
    [/gradient/, "gradient"], [/grid/, "grid"], [/blur/, "blur"], [/shimmer|shiny|glow/, "glow"],
    [/parallax/, "parallax"], [/scroll/, "scroll"], [/hover/, "hover"], [/cursor|pointer|magnet/, "cursor-follow"],
    [/morph/, "morph"], [/spring|bounce/, "spring"],
  ] as const;
  const capabilities = traits.flatMap(([pattern, value]) => pattern.test(slug) ? [value] : []);
  const visual = new Set<string>(["gradient", "grid", "blur", "glow", "parallax"]);
  return { category, capabilities,
    visualTags: capabilities.filter((value) => visual.has(value)),
    interactionTags: capabilities.filter((value) => !visual.has(value)),
  };
}

export function auditFor(adapter: Pick<Adapter, "id" | "commit">) {
  return records.find((item) => item.id === adapter.id && item.commit === adapter.commit);
}

export function applyAudit(adapter: Adapter): Adapter {
  const audit = auditFor(adapter);
  if (!audit) return adapter;
  const entries = new Map(adapter.entries.map((entry) => [entry.slug, entry]));
  for (const item of audit.items) {
    if (entries.has(item.slug) || item.status !== "verified" || !item.sourcePath) continue;
    if (!adapter.metadataOnly && !item.sourceSha256) continue;
    const classification = taxonomy(item);
    const documented = item.documentationUrl.startsWith(adapter.website) || item.documentationUrl.startsWith("https://www.cult-ui.com/");
    const entry: Entry = {
      slug: item.slug, name: item.name, description: `${adapter.name} 官方目录中的 ${item.name}。`,
      ...classification, paths: [item.sourcePath], discoveredSha256: item.sourceSha256,
      documentationUrl: item.documentationUrl,
      demoUrl: documented && adapter.metadataOnly ? item.documentationUrl : undefined,
      packageManifest: item.packageManifest,
    };
    entries.set(item.slug, entry);
  }
  return { ...adapter, entries: [...entries.values()] };
}
