import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, test } from "vitest";
import { getComponent, listComponents } from "../../packages/component-registry/src/index.ts";
import { requestAutomaticPreview } from "../../apps/web/src/app/component-preview/motion-budget.ts";
import { previewDefinition } from "../../apps/web/src/app/component-preview/definitions.ts";

test("evaluates all 670 Registry entries and preserves restricted source metadata", () => {
  const previews = listComponents().map(previewDefinition);
  expect(previews).toHaveLength(670);
  expect(previews.filter(({ sourceKind }) => sourceKind === "UPSTREAM_SOURCE")).toHaveLength(3);
  expect(previews.filter(({ sourceKind }) => sourceKind === "UI_LAB_ADAPTED")).toHaveLength(52);
  expect(previews.filter(({ sourceKind }) => sourceKind === "UI_LAB_RECREATED")).toHaveLength(10);
  const dialog = previews.find(({ componentId }) => componentId === "shadcn-ui/dialog");
  expect(dialog).toMatchObject({ sourceKind: "UI_LAB_RECREATED", implementationSkillName: "frontend-recreation" });
  expect(dialog?.upstream).toBeUndefined();
  for (const id of ["react-bits/decrypted-text", "react-bits/elastic-slider"]) {
    const preview = previews.find(({ componentId }) => componentId === id);
    expect(preview).toMatchObject({ sourceKind: "UI_LAB_RECREATED", qualityLevel: 3, implementationSkillName: "frontend-recreation" });
    expect(preview?.upstream).toBeUndefined();
  }
  expect(previews.filter(({ sourceKind }) => sourceKind === "UNAVAILABLE").every(({ knownDifferences }) => knownDifferences.length > 0)).toBe(true);
});

test("licensed previews fail closed on source, license, hash or commit changes", () => {
  const card = getComponent("shadcn-ui/card")!;
  expect(previewDefinition(card).sourceKind).toBe("UPSTREAM_SOURCE");
  expect(previewDefinition({ ...card, sourceAccess: "metadata-only" }).sourceKind).toBe("UNAVAILABLE");
  expect(previewDefinition({ ...card, sourceCommit: "different" }).sourceKind).toBe("UNAVAILABLE");
  expect(previewDefinition({ ...card, licenseStatus: "UNKNOWN" }).sourceKind).toBe("UNAVAILABLE");
  expect(previewDefinition({ ...card, sourceFiles: [{ ...card.sourceFiles[0], sha256: "changed" }] }).sourceKind).toBe("UNAVAILABLE");
});

test("vendored source differs only by declared import adapters and retains original license notices", async () => {
  for (const id of ["shadcn-ui/card", "shadcn-ui/button", "magic-ui/magic-card"]) {
    const definition = previewDefinition(getComponent(id)!);
    const [implementation, notice] = definition.implementationFiles;
    const root = new URL("../../", import.meta.url);
    const vendored = await readFile(new URL(implementation, root), "utf8");
    const original = vendored.split("\n").slice(2).join("\n")
      .replace('from "./classes"', id.startsWith("magic") ? 'from "@/lib/utils"' : 'from "cn"')
      .replace('import * as Slot from "@radix-ui/react-slot"', 'import { Slot } from "radix-ui"');
    expect(createHash("sha256").update(original).digest("hex")).toBe(definition.upstream?.files[0].sha256);
    expect(await readFile(new URL(notice, root), "utf8")).toMatch(/MIT License[\s\S]*Copyright/u);
  }
});

test("verifies every newly vendored source and blocks unauthorized adapted previews", async () => {
  const base = new URL("../../", import.meta.url);
  const entries = listComponents().filter((entry) => previewDefinition(entry).sourceKind === "UI_LAB_ADAPTED");
  for (const entry of entries) {
    const definition = previewDefinition(entry);
    expect(previewDefinition({ ...entry, sourceAccess: "metadata-only" }).sourceKind).toBe("UNAVAILABLE");
    const [source, notice] = definition.implementationFiles;
    expect(await readFile(new URL(notice, base), "utf8")).toMatch(/MIT License[\s\S]*Copyright/u);
    if (!source.includes("/upstream/")) continue;
    const vendored = await readFile(new URL(source, base), "utf8");
    const original = vendored.split("\n").slice(2).join("\n")
      .replace(/from (["'])\.\/classes\1/u, (_, quote: string) => `from ${quote}${entry.libraryId === "shadcn-ui" ? "cn" : "@/lib/utils"}${quote}`)
      .replace('import * as Slot from "@radix-ui/react-slot"', entry.id === "shadcn-ui/badge" ? 'import { Slot } from "radix-ui"' : 'import * as Slot from "@radix-ui/react-slot"')
      .replaceAll("keyof React.JSX.IntrinsicElements", entry.id === "motion-primitives/animated-group" ? "keyof JSX.IntrinsicElements" : "keyof React.JSX.IntrinsicElements");
    expect(createHash("sha256").update(original).digest("hex")).toBe(entry.sourceFiles[0].sha256);
  }
});

test("quality is measured independently of provenance and drops when the source is invalidated", () => {
  const previews = listComponents().map(previewDefinition);
  expect(previews.filter(({ qualityLevel }) => qualityLevel >= 2).every(({ qualityEvidence }) => qualityEvidence.length > 0)).toBe(true);
  expect(previewDefinition(getComponent("shadcn-ui/button")!).qualityLevel).toBe(1);
  const checkbox = previewDefinition(getComponent("shadcn-ui/checkbox")!);
  expect(checkbox).toMatchObject({ sourceKind: "UI_LAB_RECREATED", qualityLevel: 2 });
  expect(checkbox.upstream).toBeUndefined();
  const beam = getComponent("magic-ui/border-beam")!;
  expect(previewDefinition(beam)).toMatchObject({ sourceKind: "UI_LAB_ADAPTED", qualityLevel: 3 });
  expect(previewDefinition({ ...beam, sourceCommit: "changed" })).toMatchObject({ sourceKind: "UNAVAILABLE", qualityLevel: 0, lastQualityAudit: null });
});

test("allocates automatic motion to higher-priority visible previews and transfers released slots", () => {
  const grants = new Map<number, boolean>();
  const releases = [1, 2, 3, 4, 5].map((priority) =>
    requestAutomaticPreview(priority, (granted) => grants.set(priority, granted)));
  try {
    expect(grants.get(1)).toBe(false);
    expect([2, 3, 4, 5].every((priority) => grants.get(priority))).toBe(true);
    releases[4]();
    expect(grants.get(1)).toBe(true);
  } finally { releases.forEach((release) => release()); }
});
