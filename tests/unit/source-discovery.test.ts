import { describe, expect, it, vi } from "vitest";
import { componentRelationships, getComponent, getComponentLicenseReview, listComponents, listLibraries, readComponentSource } from "../../packages/component-registry/src/index.ts";
import { adapters } from "../../packages/component-registry/src/adapters/index.ts";
import { catalogueCandidates } from "../../packages/component-registry/src/discovery/catalog.ts";
import { getSourceAudit } from "../../packages/component-registry/src/discovery/coverage.ts";
import { describeRights } from "../../packages/component-registry/src/discovery/rights.ts";
import { hasReactImplementation, validatedTree } from "../../packages/component-registry/src/discovery/repository-scanner.ts";
import { libraryCatalog } from "../../apps/web/src/app/libraries/catalog.ts";

describe("fixed source discovery", () => {
  it("rejects a mismatched or truncated tree and drops symlinks", () => {
    const sha = "f".repeat(40);
    const tree = { sha, truncated: false, tree: [
      { path: "component.tsx", type: "blob", mode: "100644" },
      { path: "symlink.tsx", type: "blob", mode: "120000" },
      { path: "components", type: "tree", mode: "040000" },
    ] };
    expect([...validatedTree(tree, sha)]).toEqual(["component.tsx"]);
    expect(() => validatedTree({ ...tree, truncated: true }, sha)).toThrow();
    expect(() => validatedTree(tree, "1".repeat(40))).toThrow();
  });

  it("qualifies a rendered export and distinguishes a pure helper or private render", () => {
    expect(hasReactImplementation("panel.tsx", "export function Panel() { return <section /> }")).toBe(true);
    expect(hasReactImplementation("number.ts", "export function max(x: number) { return x }")).toBe(false);
    expect(hasReactImplementation("local.tsx", "function Private() { return <div /> }; export type Props = {};")).toBe(false);
  });

  it("coalesces alternate shadcn bases and handles a documented React Bits route", () => {
    const shadcn = adapters.find(({ id }) => id === "shadcn-ui")!;
    const paths = new Set([
      "apps/v4/content/docs/components/radix/button.mdx", "apps/v4/content/docs/components/base/button.mdx",
      "apps/v4/registry/bases/radix/ui/button.tsx", "apps/v4/registry/bases/base/ui/button.tsx",
      "apps/v4/content/docs/components/radix/data-table.mdx",
    ]);
    const { candidates } = catalogueCandidates(shadcn, paths);
    expect(candidates.filter(({ slug }) => slug === "button")).toEqual([
      expect.objectContaining({ sourcePath: "apps/v4/registry/bases/radix/ui/button.tsx" }),
    ]);
    expect(candidates.find(({ slug }) => slug === "data-table")?.reason).toBeTruthy();
    const bits = adapters.find(({ id }) => id === "react-bits")!;
    const bitsPaths = new Set(["src/demo/Micro/ShredderDemo.jsx", "src/ts-tailwind/Micro/Shredder/Shredder.tsx"]);
    expect(catalogueCandidates(bits, bitsPaths, "shredder: () => import('../demo/Micro/ShredderDemo.jsx')").candidates).toEqual([
      expect.objectContaining({ slug: "shredder", documentationUrl: "https://reactbits.dev/micro/shredder" }),
    ]);
  });
});

it("reconciles every registered ID against audited eligible directories without duplication", () => {
  const entries = listComponents();
  expect(new Set(entries.map(({ id }) => id)).size).toBe(670);
  for (const library of listLibraries()) {
    const audit = getSourceAudit(library.id, library.sourceCommit)!;
    const registered = entries.filter(({ libraryId }) => libraryId === library.id).map(({ id }) => id);
    const verified = audit.items.filter(({ status }) => status === "verified");
    expect(registered.sort()).toEqual(verified.map(({ slug }) => `${library.id}/${slug}`).sort());
    if (library.id === "react-bits") {
      expect(verified.every(({ declaredDependencies }) =>
        declaredDependencies?.evidenceUrl.includes(library.sourceCommit))).toBe(true);
      expect(verified.find(({ slug }) => slug === "blur-text")?.declaredDependencies?.npm).toEqual(["motion@^12.23.12"]);
    }
  }
  expect(libraryCatalog().every(({ coverage }) => coverage.officialRatio === 1)).toBe(true);
  const relationship = componentRelationships("shadcn-ui/dialog")!;
  expect(relationship).toMatchObject({ componentType: "dialog", implementationFamily: "shadcn-ui" });
  expect(relationship.relatedComponents).toEqual(expect.arrayContaining(["radix-ui/dialog", "base-ui/dialog", "animate-ui/dialog"]));
  expect(relationship.relatedComponents).not.toContain("shadcn-ui/dialog");
});

it("keeps source licence classes, read permission and legitimate independent previews distinct", async () => {
  const request = vi.fn<typeof fetch>();
  for (const id of ["react-bits/click-spark", "react-bits/blur-text", "react-bits/threads", "animate-ui/accordion"]) {
    expect(getComponentLicenseReview(id)).toMatchObject({
      licenseClass: "B", commercialUse: "conditional", redistribution: false,
      publicRepositoryAllowed: false, internalPreviewAllowed: false, sourceFile: null,
      copyrightNotice: expect.stringMatching(/copyright/i),
    });
    expect(getComponent(id)).toMatchObject({ sourceFiles: [] });
    expect(await readComponentSource(id, { request })).toMatchObject({ status: "metadata-only" });
  }
  expect(request).not.toHaveBeenCalled();
  expect(getComponentLicenseReview("shadcn-ui/kbd")).toMatchObject({ licenseClass: "A", publicRepositoryAllowed: true });
  expect(describeRights("MIT", "OPEN_CORE_PAID_EXTENSIONS", true)).toMatchObject({ licenseClass: "C", publicRepositoryAllowed: false });
  expect(describeRights("Commercial", "COMMERCIAL_ONLY", false)).toMatchObject({ licenseClass: "D" });
  expect(describeRights("Unknown", "UNKNOWN", false)).toMatchObject({ licenseClass: "E", commercialUse: null });
});
