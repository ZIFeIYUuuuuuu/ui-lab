import { expect, test } from "@playwright/test";
import { showcaseCategories } from "../../apps/web/src/app/components/curation-types";
import type { Curation } from "../../apps/web/src/app/components/curation";
import type { PreviewDefinition } from "../../apps/web/src/app/component-preview/definitions";

type AuditEntry = {
  id: string;
  provenance: "registry" | "public-demo" | "original";
  sourceAccess: string;
  curation: Curation;
  preview: PreviewDefinition;
};

test("curated gallery and public index agree with evidence-derived audit", async ({ page, request }) => {
  const audit = await (await request.get("/api/component-curation")).json() as {
    summary: { total: number; featured: number; available: number; sources: number };
    entries: AuditEntry[];
  };
  const byId = new Map(audit.entries.map((entry) => [entry.id, entry]));
  const featured = audit.entries.filter(({ curation }) => curation.curationStatus === "FEATURED_SHOWCASE");
  expect(audit.summary.total).toBe(audit.entries.filter(({ provenance }) => provenance === "registry").length);
  expect(byId.size).toBe(audit.entries.length);
  expect(audit.summary.available).toBe(audit.entries.filter(({ preview }) => preview.sourceKind !== "UNAVAILABLE").length);
  expect(featured).toHaveLength(audit.summary.featured);
  for (const { id, curation, preview, sourceAccess } of featured) {
    expect(curation.reviewMethod, id).toBe("FULL_INTERACTION_REVIEW");
    expect(Object.values(curation.showcaseChecks).every(Boolean), id).toBe(true);
    expect(preview.qualityLevel, id).toBeGreaterThanOrEqual(2);
    expect(preview.qualityEvidence.length, id).toBeGreaterThan(0);
    expect(preview.implementationFiles.length, id).toBeGreaterThan(0);
    expect(new Set(curation.reviewEvidence).size, id).toBeGreaterThanOrEqual(3);
    if (sourceAccess === "metadata-only") {
      expect(preview.sourceKind).toBe("UI_LAB_RECREATED");
      expect(preview.validationStatus).toBe("VERIFIED");
      expect(preview.upstream).toBeUndefined();
    }
  }
  for (const id of ["cult-ui/bg-media", "cult-ui/dither-image"]) expect(byId.get(id)?.curation.curationStatus).toBe("RESEARCH_CANDIDATE");
  for (const id of ["base-ui/checkbox", "base-ui/checkbox-group", "base-ui/meter", "base-ui/navigation-menu", "base-ui/tabs"]) {
    expect(byId.get(id)?.curation.curationStatus).toBe("FOUNDATION_REFERENCE");
  }
  const count = (key: string) => featured.filter(({ curation }) => curation.category === key).length;
  await page.goto("/components");
  await expect(page.getByRole("heading", { name: "高级交互展厅" })).toBeVisible();
  await expect(page.locator("[data-component-id]")).toHaveCount(featured.length);
  for (const [key, label] of Object.entries(showcaseCategories)) {
    await page.getByRole("navigation", { name: "主要分类导航" }).getByRole("link", { name: new RegExp(label) }).click();
    await expect(page).toHaveURL(new RegExp(`group=${key}$`));
    await expect(page.locator("[data-component-id]")).toHaveCount(count(key));
    if (!count(key)) await expect(page.getByText("此分类目前没有通过验收的站内预览。")).toBeVisible();
    await expect(page.getByText(/尚未完成组件和依赖/)).toHaveCount(0);
  }
  await page.getByRole("link", { name: "查看全部组件索引" }).click();
  await expect(page.getByRole("heading", { name: "全部组件索引" })).toBeVisible();
  await expect(page.getByText(`共 ${audit.summary.total} 个组件`, { exact: true })).toBeVisible();
  await page.goto("/components?scope=index&type=checkbox");
  await expect(page.locator('[data-component-id="base-ui/checkbox"]')).toContainText("基础原语");
  await page.goto("/components/aceternity-ui/3d-card-effect");
  await expect(page.getByRole("link", { name: "上游授权说明" })).toBeVisible();
  await expect(page.getByRole("link", { name: "GitHub 源码" })).toHaveCount(0);
});

test("independent demos load no third-party resources and stay responsive in narrow Chromium", async ({ page, request }, info) => {
  await page.setViewportSize({ width: 375, height: 720 });
  test.setTimeout(45_000);
  const external: string[] = [];
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "127.0.0.1") return route.continue();
    external.push(url.hostname);
    return route.abort();
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const stats: { id: string; animations: number; longestFrameMs: number }[] = [];
  const { entries } = await (await request.get("/api/component-curation")).json() as { entries: AuditEntry[] };
  const ids = entries.filter(({ preview }) => preview.sourceKind === "UI_LAB_RECREATED" && preview.implementationSkillName === "frontend-recreation")
    .map(({ id }) => id);
  for (const id of ids) {
    await page.goto(`/component-preview/frame/${id}`);
    await expect(page.locator("[data-preview-ready=true]")).toBeVisible();
    await expect(page.locator("main").getByRole("alert")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), id).toBe(375);
    const sample = await page.evaluate(async () => {
      const count = document.getAnimations().length;
      const deltas: number[] = [];
      let previous = await new Promise<number>(requestAnimationFrame);
      for (let frame = 0; frame < 20; frame++) {
        const now = await new Promise<number>(requestAnimationFrame);
        deltas.push(now - previous);
        previous = now;
      }
      return { animations: count, longestFrameMs: Math.round(Math.max(...deltas)) };
    });
    stats.push({ id, ...sample });
    await page.screenshot({ path: info.outputPath(id.replace("/", "-") + ".png") });
  }
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
  info.annotations.push({ type: "preview-visual-evidence", description: JSON.stringify(ids) });
  console.log(JSON.stringify(stats));
});
