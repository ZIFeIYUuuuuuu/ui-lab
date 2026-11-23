import { posix } from "node:path";
import type { Adapter } from "../adapters/spec.ts";
import { blobUrl } from "../upstream.ts";

export type DiscoveryItem = {
  slug: string;
  name: string;
  documentationUrl: string;
  evidencePath: string;
  sourcePath?: string;
  sourceSha256?: string;
  packageManifest?: string;
  declaredDependencies?: { npm: string[]; registry: string[]; evidenceUrl: string };
  status: "verified" | "excluded" | "pending";
  reason?: string;
};

export type SourceAudit = {
  id: string;
  commit: string;
  checkedAt: string;
  scope: string;
  directoryEvidence: string[];
  license: { id: string; url: string; sha256: string; copyrightNotice: string | null };
  workspaces: string[];
  additionalNotices: string[];
  presentations: { registryFiles: number; demoFiles: number; storybook: boolean };
  paid: { url: string; count: number | null } | null;
  items: DiscoveryItem[];
};

type Candidate = Omit<DiscoveryItem, "status" | "sourceSha256">;

const radixPublic = new Set("accordion alert-dialog aspect-ratio avatar checkbox collapsible context-menu dialog dropdown-menu form hover-card label menubar navigation-menu one-time-password-field password-toggle-field popover progress radio-group scroll-area select separator slider switch tabs toast toggle toggle-group toolbar tooltip".split(" "));
const shadcnGuides = new Set(["index", "direction", "typography", "data-table", "date-picker"]);
const cultBrandReferences = /^(?:apple-|mac-screen$)/;
const magicBrandReferences = /^(?:android|iphone|safari)$/;

export function prettify(slug: string) {
  return slug.split("-").map((word) => word === "ui" || word === "otp" || word === "ai" ? word.toUpperCase() : word[0].toUpperCase() + word.slice(1)).join(" ");
}

export function catalogueCandidates(adapter: Adapter, paths: Set<string>, publicIndex = ""): { scope: string; candidates: Candidate[]; roots: string[] } {
  const make = (slug: string, evidencePath: string, documentationUrl: string, sourcePath?: string, reason?: string, packageManifest?: string) =>
    ({ slug, name: prettify(slug), evidencePath, documentationUrl, sourcePath, reason, packageManifest });
  const matching = (pattern: RegExp) => [...paths].flatMap((path) => {
    const match = pattern.exec(path);
    return match ? [{ path, slug: match[1] }] : [];
  });
  const pick = (...values: string[]) => values.find((value) => paths.has(value));
  const github = (path: string) => blobUrl(adapter.repository, adapter.commit, path);
  const docs = adapter.documentation.replace(/\/$/, "");
  const slugged = new Map<string, Candidate>();
  switch (adapter.id) {
    case "shadcn-ui": {
      for (const base of ["radix", "base", "aria"]) {
        for (const { path, slug } of matching(new RegExp(`^apps/v4/content/docs/components/${base}/([^/]+)\\.mdx$`))) {
          if (slugged.has(slug)) continue;
          const sourcePath = pick(`apps/v4/registry/bases/${base}/ui/${slug}.tsx`);
          // Another Base is considered only when the preferred one lacks an implementation.
          if (!sourcePath && !shadcnGuides.has(slug)
            && ["radix", "base", "aria"].some((flavor) => paths.has(`apps/v4/registry/bases/${flavor}/ui/${slug}.tsx`))) continue;
          slugged.set(slug, make(slug, path, `https://ui.shadcn.com/docs/components/${base}/${slug}`, sourcePath,
            shadcnGuides.has(slug) ? "文档、组装指南或上下文工具" : undefined));
        }
      }
      return { scope: "官方组件文档中的 Radix、Base、React Aria 实现合并，优先 Radix。", roots: ["apps/v4/content/docs/components", "apps/v4/registry/bases"], candidates: [...slugged.values()] };
    }
    case "radix-ui":
      return { scope: "官方 Primitives Components 列表和固定工作区，包含明确标注的 Preview。", roots: ["packages/react", "apps/storybook"], candidates:
        matching(/^packages\/react\/([^/]+)\/package\.json$/).map(({ path, slug }) =>
          make(slug, path, radixPublic.has(slug) ? `${docs}/${slug}` : github(path), pick(`packages/react/${slug}/src/${slug}.tsx`),
            radixPublic.has(slug) ? undefined : "内部包、打包入口或官方 Utilities", path)),
      };
    case "base-ui":
      return { scope: "固定文档 Components 清单，根实现和发布包清单交叉核对。", roots: ["docs/src/app/(docs)/react/components", "packages/react/src"], candidates:
        matching(/^docs\/src\/app\/\(docs\)\/react\/components\/([^/]+)\/page\.mdx$/).map(({ path, slug }) => {
          const directory = `packages/react/src/${slug}`;
          const name = slug === "otp-field" ? "OTPField" : prettify(slug).replaceAll(" ", "");
          return make(slug, path, `${docs}/${slug}`, pick(`${directory}/root/${name}Root.tsx`, `${directory}/${name}.tsx`,
            ...[...paths].filter((entry) => entry.startsWith(`${directory}/root/`) && entry.endsWith("Root.tsx"))));
        }),
      };
    case "magic-ui":
    case "cult-ui": {
      const isCult = adapter.id === "cult-ui";
      const directory = isCult ? "apps/www/registry/default/ui" : "apps/www/registry/magicui";
      const aliases: Record<string, string> = isCult ? { "bg-animated-fractal-grid": "bg-animated-fractal-dot-grid", "hero-color-panels": "hero-color-panel" } : {};
      return { scope: "固定官方 Components 文档与同版免费实现。外部 Pro、独立站点及品牌复刻另计。", roots: ["apps/www/content/docs/components", directory], candidates:
        matching(/^apps\/www\/content\/docs\/components\/([^/]+)\.mdx$/).map(({ path, slug }) =>
          make(slug, path, `${isCult ? docs : "https://magicui.design/docs/components"}/${slug}`, pick(`${directory}/${aliases[slug] ?? slug}.tsx`),
            slug === "index" ? "目录首页" : (isCult ? cultBrandReferences : magicBrandReferences).test(slug) ? "品牌外观与素材权利待独立核验" : undefined)),
      };
    }
    case "motion-primitives":
      return { scope: "固定主站 docs 与 components/core；按文章对应实现收录。", roots: ["app/docs", "components/core"], candidates:
        matching(/^app\/docs\/([^/]+)\/page\.mdx$/).map(({ path, slug }) =>
          make(slug, path, github(path), pick(`components/core/${slug}.tsx`), slug === "installation" ? "安装指南" : undefined)),
      };
    case "react-bits": {
      const categories: Record<string, string> = { Animations: "animations", TextAnimations: "text-animations", Components: "components", Backgrounds: "backgrounds", Micro: "micro" };
      for (const match of publicIndex.matchAll(/['"]?([a-z0-9-]+)['"]?:\s*\(\)\s*=>\s*import\(['"]\.\.\/demo\/([A-Za-z]+)\/([A-Za-z0-9]+)Demo(?:\.[jt]sx?)?['"]\)/g)) {
        const [, slug, group, name] = match;
        const category = categories[group];
        const evidence = pick(`src/demo/${group}/${name}Demo.jsx`, `src/demo/${group}/${name}Demo.tsx`);
        const source = pick(`src/ts-tailwind/${group}/${name}/${name}.tsx`, `src/ts-default/${group}/${name}/${name}.tsx`);
        if (category && evidence && !slugged.has(slug)) slugged.set(slug, make(slug, evidence, `${docs}/${category}/${slug}`, source));
      }
      return { scope: "React 公开导航与 Demo 源路径。TS/CSS 和 TS/Tailwind 等实现变体去重，Pro、工具和声音库范围外。", roots: ["src/constants/Components.js", "src/demo", "src/ts-tailwind"], candidates: [...slugged.values()] };
    }
    case "animate-ui": {
      for (const family of ["animate-ui", "radix-ui", "base-ui", "react-aria"]) {
        for (const { path, slug } of matching(new RegExp(`^apps/v2/content/docs/primitives/${family}/([^/]+)\\.mdx$`))) {
          if (slug === "index" || slugged.has(slug)) continue;
          const directory = `packages/react/src/primitives/${family}/${slug}`;
          const candidates = [...paths].filter((entry) => (entry.startsWith("packages/react/src/primitives/") || entry.startsWith("apps/v2/registry/"))
            && !entry.includes("/vue/") && entry.endsWith(`/${slug}/index.tsx`));
          if (slug === "sheet") {
            slugged.set(slug, make(slug, path, `${docs}/primitives/${family}/${slug}`, undefined, "官方标注为 Dialog 的侧边配置示例。"));
            continue;
          }
          const short = slug.replace(/-(?:text|button)$/, "");
          const source = pick(`${directory}/${slug}.tsx`, `${directory}/index.tsx`, ...candidates,
            ...(slug.endsWith("-text") ? [`packages/react/src/primitives/texts/${short}/index.tsx`] : []),
            ...(slug.endsWith("-button") ? [`packages/react/src/primitives/buttons/${short}/index.tsx`, `apps/v2/registry/buttons/${short}/index.tsx`] : []));
          if (source) slugged.set(slug, make(slug, path, `${docs}/primitives/${family}/${slug}`, source));
          else if (!["animate-ui", "radix-ui", "base-ui", "react-aria"].some((base) => paths.has(`packages/react/src/primitives/${base}/${slug}/index.tsx`))) {
            slugged.set(slug, make(slug, path, `${docs}/primitives/${family}/${slug}`));
          }
        }
      }
      for (const { path, slug } of matching(/^apps\/v2\/content\/docs\/backgrounds\/([^/]+)\.mdx$/)) {
        if (slug !== "index") slugged.set(`background-${slug}`, make(`background-${slug}`, path, `${docs}/backgrounds/${slug}`, pick(`apps/v2/registry/backgrounds/${slug}/index.tsx`)));
      }
      return { scope: "Animate UI v2 的 React 原语和背景。合并多 Base，实现包与文档交叉定位。旧版、Vue、图标集合及工具范围外。",
        roots: ["apps/v2/content/docs", "packages/react/src", "apps/v2/registry/backgrounds"], candidates: [...slugged.values()] };
    }
    default:
      throw new Error(`No reviewed discovery rules for ${adapter.id}.`);
  }
}

export function auditSurface(paths: Set<string>) {
  const list = [...paths];
  return {
    workspaces: list.filter((path) => path === "package.json" || /^packages\/[^/]+\/package\.json$/.test(path)).sort(),
    additionalNotices: list.filter((path) => /(?:licen[cs]e|copying|third[-_ ]party|copyright|notice)(?:[.-]|$)/i.test(posix.basename(path))).sort(),
    presentations: {
      registryFiles: list.filter((path) => /(?:^|\/)registry(?:-item)?\.(?:json|ts)$/.test(path)).length,
      demoFiles: list.filter((path) => /(?:^|\/)(?:demos?|examples?|stories)(?:\/|-)|\.(?:demo|stories)\.[jt]sx?$/.test(path)).length,
      storybook: list.some((path) => path.includes(".storybook/")),
    },
  };
}
