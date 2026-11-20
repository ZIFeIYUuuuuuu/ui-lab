import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { execFileSync } from "node:child_process";

export async function createFixtureProject() {
  const root = await mkdtemp(join(tmpdir(), "ui-lab-fixture-"));
  const path = join(root, "project");
  const outside = join(root, "outside");
  await Promise.all([mkdir(path), mkdir(outside)]);

  function write(file: string, contents: string | Uint8Array) {
    const target = join(path, file);
    return mkdir(dirname(target), { recursive: true }).then(() => writeFile(target, contents));
  }

  await Promise.all([
    write("package.json", JSON.stringify({
      name: "ui-lab-fixture",
      engines: { node: ">=24" },
      dependencies: { next: "^16", react: "^19", "class-variance-authority": "^0.7", "lucide-react": "^0.525" },
      devDependencies: { tailwindcss: "^4", typescript: "^5" },
      scripts: { postinstall: "echo unexpected > SCAN_WROTE_FILE" },
    })),
    write("pnpm-lock.yaml", "lockfileVersion: '9.0'\n"),
    write("tsconfig.json", JSON.stringify({ compilerOptions: { paths: { "@/*": ["./src/*"] } } })),
    write("src/app/page.tsx", 'import { Button } from "@/components"; export default function Home() { return <main><Button label="Hello" /></main>; }'),
    write("src/app/(shop)/products/[id]/page.tsx", 'import { Button as Buy } from "@/components"; export default function Product() { return <Buy label="Buy" />; }'),
    write("src/pages/legal.tsx", "export default function Legal() { return <article>Legal</article>; }"),
    write("src/pages/api/status.ts", 'export function handler() { return "ignored"; }'),
    write("src/components/index.ts", 'export { default as Button } from "./Button";'),
    write("src/components/Button.tsx", `
      import { cva } from "class-variance-authority";
      import { Box } from "lucide-react";
      interface ButtonProps { label: string; size?: "sm" | "lg"; }
      const variants = cva("button", { variants: { size: { sm: "small", lg: "large" } } });
      export default function Button({ label, size = "sm" }: ButtonProps) {
        return <button className={variants({size})}><Box />{label}</button>;
      }
    `),
    write("src/app/globals.css", ':root { color-scheme: light dark; --foreground: #202020; --border-radius: 6px; }\n[data-theme="dark"] { --foreground: #eee; }'),
    write("tailwind.config.ts", 'export default { darkMode: "class", theme: { extend: { spacing: { inset: "2rem" } } } };'),
    write("src/components/Providers.tsx", 'import { ThemeProvider } from "next-themes"; export const Providers = () => <ThemeProvider defaultTheme="light" />;'),
    write(".env.local", "FIXTURE_SECRET=secret-marker-never-in-report"),
    write("tokens.json", '{"key":"secret-marker-never-in-report"}'),
  ]);

  function git(...args: string[]) {
    return execFileSync("git", ["-C", path, ...args], { encoding: "utf8" }).trim();
  }

  async function snapshot() {
    const files = await readdir(path, { recursive: true, withFileTypes: true });
    const entries = files.filter((file) => !file.parentPath.startsWith(join(path, ".git")) && file.name !== ".git");
    return {
      gitStatus: git("status", "--porcelain", "--untracked-files=all"),
      commits: git("rev-list", "--all"),
      entries: await Promise.all(entries.map(async (entry) => {
        const fullPath = join(entry.parentPath, entry.name);
        return [fullPath.slice(path.length + 1), entry.isFile()
          ? createHash("sha256").update(await readFile(fullPath)).digest("hex") : entry.isDirectory() ? "directory" : "link"];
      })).then((items) => items.sort((a, b) => a[0].localeCompare(b[0]))),
    };
  }

  return { path, outside, write, git, snapshot, cleanup: () => rm(root, { recursive: true, force: true }) };
}
