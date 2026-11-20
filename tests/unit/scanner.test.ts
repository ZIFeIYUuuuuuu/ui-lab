import { link, mkdir, rename, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createFixtureProject } from "../fixtures/project";
import { allowedProjectPath, grantRoot, inventoryFiles, readSource } from "../../apps/local-agent/src/scanner/files";
import { scanProject } from "../../apps/local-agent/src/scanner/scanner";

let fixture: Awaited<ReturnType<typeof createFixtureProject>>;
const signal = new AbortController().signal;

beforeEach(async () => {
  fixture = await createFixtureProject();
});

afterEach(async () => {
  await fixture.cleanup();
});

describe("read-only project inventory", () => {
  it("normalizes the selected directory and rejects malformed or parent-traversal paths", async () => {
    const grant = await grantRoot(fixture.path + "/", signal);
    expect(grant.label).toBe("…/project");
    expect(allowedProjectPath(fixture.path + "/")).toBe(fixture.path);
    expect(() => allowedProjectPath("relative/project")).toThrow("absolute");
    expect(() => allowedProjectPath(fixture.path + "/../outside")).toThrow("parent traversal");
  });

  it("blocks symlink and hardlink escapes and ignores credentials and binary or large sources", async () => {
    const external = join(fixture.outside, "outside.ts");
    await writeFile(external, "export const External = 'private';");
    await symlink(fixture.outside, join(fixture.path, "symlink"), "dir");
    await symlink(external, join(fixture.path, "src", "symlink.ts"), "file");
    await link(external, join(fixture.path, "src", "hardlink.ts"));
    await fixture.write("src/binary.ts", Buffer.from([0, 1, 2]));
    await fixture.write("src/large.ts", Buffer.alloc(600_000, "a"));
    const root = await grantRoot(fixture.path, signal);
    await expect(grantRoot(join(fixture.path, "symlink"), signal)).rejects.toThrow("could not be opened");
    await expect(readSource(root, "symlink/outside.ts", signal)).rejects.toThrow("Symbolic links");
    await expect(readSource(root, "../outside/outside.ts", signal)).rejects.toThrow("Invalid source path");
    const inventory = await inventoryFiles(root, signal);
    for (const name of [".env.local", "tokens.json", "symlink/outside.ts", "src/symlink.ts", "src/hardlink.ts", "src/binary.ts", "src/large.ts"]) {
      expect(inventory.files.has(name), name).toBe(false);
    }
    expect(inventory.warnings[0]?.code).toBe("partial-scan");
  });

  it("detects package metadata, Next conventions, React references, Props and design tokens", async () => {
    fixture.git("init", "-q");
    const before = await fixture.snapshot();
    const root = await grantRoot(fixture.path, signal);
    const report = await scanProject(root, "fixture", signal);

    expect(report.schemaVersion).toBe(1);
    expect(report.scanVersion).toMatch(/^[a-f0-9]{64}$/);
    expect(report.manifest).toMatchObject({
      name: "ui-lab-fixture", rootLabel: "…/project", packageManager: "pnpm", nodeRequirement: ">=24",
      frameworks: ["Next.js", "React"], themes: ["dark", "light"], themeProviders: ["next-themes"],
    });
    expect(report.routes.map(({ path }) => path)).toEqual(["/", "/legal", "/products/[id]"]);
    const button = report.components.find(({ name, kind }) => name === "Button" && kind === "custom");
    expect(button).toMatchObject({
      relativePath: "src/components/Button.tsx", usageCount: 2, confidence: "high",
      props: [{ name: "label", required: true, type: "string" }, { name: "size", required: false }],
      variants: [{ name: "size", options: ["sm", "lg"] }],
      dependencies: ["class-variance-authority", "lucide-react"],
    });
    expect(button?.usages.flatMap(({ routes }) => routes).sort()).toEqual(["/", "/products/[id]"]);
    expect(report.components).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: "button", kind: "native" }),
      expect.objectContaining({ name: "Box", kind: "third-party" }),
      expect.objectContaining({ name: "Home", kind: "page" }),
    ]));
    expect(report.tokens).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: "--foreground", theme: "dark", value: "#eee", contentHash: expect.any(String) }),
      expect.objectContaining({ name: "--border-radius", category: "radius" }),
      expect.objectContaining({ name: "spacing.inset", value: "2rem", source: "typescript-ast" }),
    ]));
    expect(JSON.stringify(report)).not.toContain(fixture.path);
    expect(JSON.stringify(report)).not.toContain("secret-marker-never-in-report");
    expect(await fixture.snapshot()).toEqual(before);
  });

  it("handles static nested React Router paths, Vite entry HTML and Remix naming", async () => {
    await fixture.write("package.json", JSON.stringify({ name: "routes", dependencies: {
      "react-router-dom": "7", vite: "7", "@remix-run/react": "2",
    } }));
    await fixture.write("index.html", "<!doctype html><div id='root'></div>");
    await fixture.write("routes.tsx", `
      import { createBrowserRouter as router, Route } from "react-router-dom";
      export const routes = router([{ path: "/shop", children: [{ path: "details" }, { index: true }] }]);
      export const Menu = () => <Route path="/docs"><Route path=":slug" /><Route index /></Route>;
    `);
    await fixture.write("app/routes/_index.tsx", "export default function Home() { return <main/>; }");
    await fixture.write("app/routes/shop.\$id.tsx", "export default function Shop() { return <main/>; }");
    const report = await scanProject(await grantRoot(fixture.path, signal), "routes", signal);
    expect(report.routes).toEqual(expect.arrayContaining([
      expect.objectContaining({ path: "/shop/details", framework: "React Router" }),
      expect.objectContaining({ path: "/docs/:slug", framework: "React Router" }),
      expect.objectContaining({ path: "/", framework: "Vite" }),
      expect.objectContaining({ path: "/shop/:id", framework: "Remix" }),
    ]));
  });

  it("returns a structured manifest error and rejects a replaced grant", async () => {
    const root = await grantRoot(fixture.path, signal);
    await fixture.write("package.json", "{invalid");
    await expect(scanProject(root, "fixture", signal)).rejects.toMatchObject({ detail: { code: "not-a-project" } });
    await rename(fixture.path, join(fixture.path, "..", "old-project"));
    await mkdir(fixture.path);
    await expect(inventoryFiles(root, signal)).rejects.toMatchObject({ detail: { code: "access-denied" } });
    const aborted = new AbortController();
    aborted.abort();
    await expect(scanProject(root, "fixture", aborted.signal)).rejects.toMatchObject({ name: "AbortError" });
  });
});
