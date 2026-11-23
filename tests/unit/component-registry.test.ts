import { describe, expect, it, vi } from "vitest";
import { extractDeclarations } from "../../packages/component-registry/src/extract";
import { fileLicenseOverride, licenseFromIdentifier, licenseStatus, mayReturnSource } from "../../packages/component-registry/src/license";
import { getComponent, getLibrary, listComponents, listLibraries, readComponentSource, searchComponents } from "../../packages/component-registry/src/index";
import { rawFile, sha256 } from "../../packages/component-registry/src/upstream";

const sampleIds = ["shadcn-ui/button", "radix-ui/dialog", "base-ui/button", "magic-ui/magic-card", "motion-primitives/spotlight", "cult-ui/shift-card"];

describe("component registry", () => {
  it("indexes real components and records their pinned license and source evidence", () => {
    const libraries = listLibraries();
    expect(libraries.map(({ id }) => id)).toEqual(["shadcn-ui", "radix-ui", "base-ui", "magic-ui", "motion-primitives", "cult-ui", "react-bits", "animate-ui"]);
    expect(listComponents()).toHaveLength(670);
    expect(getLibrary("magic-ui")?.license.status).toBe("OPEN_CORE_PAID_EXTENSIONS");

    for (const component of listComponents()) {
      expect(component.sourceCommit).toMatch(/^[a-f0-9]{40}$/);
      expect(component.sourceCommit).toBe(getLibrary(component.libraryId)?.sourceCommit);
      expect(component.documentationUrl).toMatch(/^https:\/\//);
      for (const file of component.sourceFiles) {
        expect(file.url).toContain(component.sourceCommit);
        expect(component.license.evidence).toContainEqual(expect.objectContaining({
          kind: "source-review", path: file.path, checkedAt: component.lastScannedAt, sha256: file.sha256,
        }));
      }
      expect(component.license.evidence.some(({ kind, sha256 }) => kind === "license-file" && sha256)).toBe(true);
    }

    for (const id of sampleIds) expect(getComponent(id)?.sourceAccess).toBe("allowed");
  });

  it("ranks exact names and applies category, feature, framework, styling and license filters", () => {
    expect(searchComponents({ query: "card" })[0]?.id).toBe("shadcn-ui/card");
    expect(searchComponents({ category: "card", capabilities: ["mouse-tracking", "spotlight"],
      framework: "react", styling: "tailwind css", licenseStatus: "OPEN_SOURCE" }).map(({ id }) => id))
      .toEqual(["magic-ui/magic-card"]);
    expect(searchComponents({ capabilities: ["mouse-tracking"] }).map(({ libraryId }) => libraryId))
      .toEqual(["magic-ui", "motion-primitives"]);
    expect(searchComponents({ libraryId: "base-ui", limit: 1 })).toHaveLength(1);
    expect(searchComponents({ licenseStatus: "COMMERCIAL_ONLY" })).toEqual([]);
  });

  it("extracts actual exports and Button variants without inferring inherited props", () => {
    const button = getComponent("shadcn-ui/button");
    expect(button?.exports).toContain("Button");
    expect(button?.variants).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: "variant", options: expect.arrayContaining(["default", "outline"]) }),
      expect.objectContaining({ name: "size" }),
    ]));
    expect(button?.props).toContainEqual(expect.objectContaining({ name: "asChild" }));
    expect(button?.dependencies.some(({ name }) => name === "class-variance-authority")).toBe(true);
    expect(getComponent("magic-ui/animated-gradient-text")?.variants).toBeNull();
  });

  it("extracts aliases, literal dynamic imports and flags assets and unresolved imports", () => {
    const result = extractDeclarations("component.tsx", `
      import { cva as variants } from "class-variance-authority";
      const styles = variants("card", { variants: { tone: { calm: "", bold: "" } } });
      export interface CardProps { optional?: string; required: boolean }
      export { styles as cardStyles };
      const load = (name: string) => import(name);
      const known = () => import("./known");
      const background = "url(./texture.webp)";
    `);
    expect(result.exports).toEqual(["CardProps", "cardStyles"]);
    expect(result.props.map(({ name, required }) => [name, required])).toEqual([["optional", false], ["required", true]]);
    expect(result.variants).toEqual([{ name: "tone", declaredIn: "styles", options: ["calm", "bold"] }]);
    expect(result.imports).toEqual(["./known", "class-variance-authority"]);
    expect(result.assetReferences).toHaveLength(1);
    expect(result.hasDynamicImport).toBe(true);
  });

  it("keeps license gates separate from library-level open-core status", () => {
    expect(fileLicenseOverride("// SPDX-License-Identifier: AGPL-3.0-only")).toBe("AGPL");
    expect(fileLicenseOverride("// Copyright example. All rights reserved.")).toBe("Custom");
    expect(licenseStatus(licenseFromIdentifier("MIT with Commons Clause"))).toBe("FREE_RESTRICTED");
    expect(licenseStatus(licenseFromIdentifier("Proprietary"))).toBe("COMMERCIAL_ONLY");
    for (const id of ["GPL", "AGPL", "Commons Clause", "Commercial", "Custom", "Unknown"] as const) {
      expect(mayReturnSource(id, licenseStatus(id))).toBe(false);
    }
    expect(mayReturnSource("MIT", "OPEN_CORE_PAID_EXTENSIONS")).toBe(false);
    expect(mayReturnSource("MIT", "OPEN_SOURCE")).toBe(true);
  });

  it("returns official documentation without requesting denied source", async () => {
    const request = vi.fn<typeof fetch>();
    const dialog = getComponent("shadcn-ui/dialog");
    expect(dialog?.sourceAccess).toBe("metadata-only");
    expect(await readComponentSource("shadcn-ui/dialog", { request })).toMatchObject({
      status: "metadata-only", documentationUrl: dialog?.documentationUrl,
    });
    expect(await readComponentSource("no-such-component", { request })).toEqual({ status: "not-found" });
    expect(request).not.toHaveBeenCalled();
  });

  it("rejects mutable paths, caller mutations and tampered upstream contents", async () => {
    const button = getComponent("shadcn-ui/button")!;
    button.sourceAccess = "metadata-only";
    expect(getComponent(button.id)?.sourceAccess).toBe("allowed");
    expect(() => rawFile("https://github.com/lib/owner", "a".repeat(40), "../config.ts")).toThrow("Invalid pinned source path");
    const request = vi.fn<typeof fetch>().mockImplementation(async () => new Response("changed content"));
    await expect(readComponentSource(button.id, { request })).rejects.toThrow("SHA-256");
    expect(request).toHaveBeenCalled();
  });
});

it.skipIf(process.env.UI_LAB_LIVE_REGISTRY !== "1")("retrieves real source and license notices from all six pinned upstreams", async () => {
  for (const id of sampleIds) {
    const result = await readComponentSource(id);
    expect(result.status).toBe("available");
    if (result.status !== "available") throw new Error(`Missing source for ${id}.`);
    expect(result.files[0].content).toMatch(/(?:import|export)\s/);
    expect(result.files.every((file) => sha256(file.content) === file.sha256)).toBe(true);
    expect(result.notices[0].content).toMatch(/MIT License/i);
  }
}, 35_000);
