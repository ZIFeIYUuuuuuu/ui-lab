import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, test } from "vitest";
import { getComponent, searchComponents } from "../../packages/component-registry/src/index.ts";
import { previewDefinition } from "../../apps/web/src/app/component-preview/definitions.ts";

test("evaluates all 19 Registry entries and preserves restricted source metadata", () => {
  const previews = searchComponents().map(previewDefinition);
  expect(previews).toHaveLength(19);
  expect(previews.filter(({ sourceKind }) => sourceKind === "UPSTREAM_SOURCE")).toHaveLength(3);
  expect(previews.filter(({ sourceKind }) => sourceKind === "UNAVAILABLE")).toHaveLength(15);
  const dialog = previews.find(({ componentId }) => componentId === "shadcn-ui/dialog");
  expect(dialog).toMatchObject({ sourceKind: "UI_LAB_RECREATED", implementationSkillName: "frontend-recreation" });
  expect(dialog?.upstream).toBeUndefined();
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
