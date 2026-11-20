import type { Framework, ProjectManifest } from "@ui-lab/contracts";
import { readSource, ScanFailure, sourceOf, type AuthorizedRoot, type SourceFile } from "./files.ts";

type JsonObject = Record<string, unknown>;
const plain = (value: unknown): JsonObject =>
  value && typeof value === "object" && !Array.isArray(value) ? value as JsonObject : {};

const frameworks: ReadonlyArray<[string, Framework]> = [
  ["next", "Next.js"], ["react", "React"], ["react-router", "React Router"], ["react-router-dom", "React Router"],
  ["vite", "Vite"], ["@remix-run/react", "Remix"], ["vue", "Vue"], ["nuxt", "Nuxt"],
  ["svelte", "Svelte"], ["@sveltejs/kit", "SvelteKit"], ["astro", "Astro"],
];

function firstString(value: unknown, pattern: RegExp) {
  return typeof value === "string" && pattern.test(value) ? value : undefined;
}

function dependencyCategory(name: string, runtime: JsonObject): ProjectManifest["dependencies"][number]["category"] {
  if (/^(?:@radix-ui\/|@headlessui\/|@ariakit\/|@mui\/|@chakra-ui\/|antd$|shadcn$|@mantine\/)/.test(name)) return "ui";
  if (/^(?:motion|framer-motion|gsap|react-spring|@react-spring\/.*)$/.test(name)) return "animation";
  if (/^(?:lucide-react|react-icons|@heroicons\/.*|@tabler\/icons.*)$/.test(name)) return "icons";
  if (/^(?:tailwindcss|@tailwindcss\/.*|postcss|sass|less|styled-components|@emotion\/.*|class-variance-authority)$/.test(name)) return "styles";
  return Object.hasOwn(runtime, name) ? "runtime" : "development";
}

export async function readProjectPackage(root: AuthorizedRoot, signal: AbortSignal) {
  const file = await readSource(root, "package.json", signal).catch(() => undefined);
  signal.throwIfAborted();
  if (!file) throw new ScanFailure({
    code: "not-a-project", message: "Choose a project directory containing a readable package.json.", relativePath: "package.json",
  });
  return file;
}

export function detectProject(root: AuthorizedRoot, file: SourceFile, files: Map<string, SourceFile>, lockfiles: string[]): ProjectManifest {
  let pkg: JsonObject;
  try {
    pkg = plain(JSON.parse(file.text));
    if (Object.keys(pkg).length === 0) throw new Error();
  } catch {
    throw new ScanFailure({ code: "not-a-project", message: "package.json could not be parsed.", relativePath: "package.json" });
  }

  const runtime = plain(pkg.dependencies);
  const development = plain(pkg.devDependencies);
  const all = { ...development, ...runtime, ...plain(pkg.peerDependencies), ...plain(pkg.optionalDependencies) };
  const names = Object.keys(all).filter((name) => /^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+$/i.test(name)).sort();
  const has = (name: string) => Object.hasOwn(all, name);
  const paths = [...files.keys()];
  const detected = [...new Set(frameworks.filter(([name]) => has(name)).map(([, framework]) => framework))];

  return {
    ...sourceOf(file, "manifest"),
    rootLabel: root.label,
    name: firstString(pkg.name, /^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]{1,214}$/i) ?? root.label.slice(2),
    packageManager: firstString(pkg.packageManager, /^(?:pnpm|npm|yarn|bun)(?:@[0-9A-Za-z.+-]{1,90})?$/)
      ?? (lockfiles.includes("pnpm-lock.yaml") ? "pnpm"
        : lockfiles.includes("yarn.lock") ? "yarn"
        : lockfiles.includes("package-lock.json") ? "npm"
        : lockfiles.some((path) => path.startsWith("bun.lock")) ? "bun" : undefined),
    nodeRequirement: firstString(plain(pkg.engines).node, /^[0-9vV.*Xx~^<>=| +\-]{1,90}$/),
    frameworks: detected,
    languages: [
      ...(has("typescript") || paths.some((path) => /\.tsx?$/.test(path)) ? ["TypeScript"] : []),
      ...(paths.some((path) => /\.[mc]?jsx?$/.test(path)) ? ["JavaScript"] : []),
    ],
    styling: [
      ...(has("tailwindcss") || paths.some((path) => /(?:^|\/)tailwind\.config\./.test(path)) ? ["Tailwind CSS"] : []),
      ...(paths.some((path) => path.endsWith(".css")) ? ["CSS"] : []),
      ...(paths.some((path) => path.endsWith(".module.css")) ? ["CSS Modules"] : []),
      ...(has("sass") || paths.some((path) => /\.s[ac]ss$/.test(path)) ? ["Sass"] : []),
      ...(has("less") || paths.some((path) => path.endsWith(".less")) ? ["Less"] : []),
      ...(has("styled-components") ? ["styled-components"] : []),
      ...(has("@emotion/react") ? ["Emotion"] : []),
    ],
    buildTools: ["vite", "webpack", "rollup", "parcel", "esbuild", "turbo", "tsup"].filter(has),
    lockfiles,
    themeProviders: [],
    themes: [],
    dependencies: names.slice(0, 250).map((name) => ({
      name, version: firstString(all[name], /^[0-9a-zA-Z.*^<>=~| +\-]{1,90}$/),
      category: dependencyCategory(name, runtime),
    })),
  };
}
