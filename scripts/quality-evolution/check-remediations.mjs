import fs from "node:fs";
import path from "node:path";
import { chromium, expect } from "@playwright/test";

const [host, label = "remediations"] = process.argv.slice(2);
const response = await fetch(host);
if (!response.ok) throw new Error("Site is unavailable: " + response.status);
const folder = path.resolve("reports/quality-evolution/evidence", label);
fs.mkdirSync(folder, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const cases = {
  "principle/map-wxad-spross-4": async (page, scope, avoid) => {
    const trigger = scope.getByRole("button", { name: "添加标签", exact: true });
    await trigger.click();
    const group = scope.getByRole("group", { name: "标签菜单" });
    await expect(group).toHaveAttribute("data-side", avoid ? "bottom" : "top");
    const clips = await group.evaluate((node) => {
      const rect = node.getBoundingClientRect();
      const boundary = node.closest(".edge-boundary").getBoundingClientRect();
      return rect.bottom > boundary.bottom + 1 || rect.right > boundary.right + 1 || rect.top < boundary.top - 1;
    });
    expect(clips).toBe(avoid);
    await trigger.press("Escape");
    await expect(trigger).toBeFocused();
    await scope.getByLabel("锚点位置").selectOption("左上");
    await trigger.click();
    await scope.getByRole("button", { name: "技术审阅" }).click();
    await expect(scope.locator("output")).toContainText("已添加 技术审阅");
    return { clips };
  },
  "principle/map-emil-you-dont-need-animations-3": async (_page, scope, avoid) => {
    await scope.getByRole("tab", { name: "待处理" }).press("ArrowRight");
    const archive = scope.getByRole("tab", { name: "已归档" });
    await expect(archive).toBeFocused();
    await archive.press("ArrowRight");
    const useResult = scope.getByRole("button", { name: "查看我提交的校样" });
    if (avoid) expect(await useResult.isDisabled()).toBe(true);
    else expect(await useResult.isEnabled()).toBe(true);
    await useResult.click();
    await expect(scope.locator("output")).toContainText("已打开");
  },
  "principle/map-emil-7-practical-animation-tips-7": async (_page, scope, avoid) => {
    async function trial(button) {
      await scope.getByRole("button", { name: button }).click();
      const output = scope.locator("output");
      await expect(output).toHaveText(/反馈帧 \d+ ms · 形状收尾 \d+ ms/);
      return (await output.textContent()).match(/\d+/g).map(Number);
    }
    const short = await trial("标记已校对");
    const long = await trial("展开票据详情");
    if (avoid) expect(Math.min(short[0], long[0])).toBeGreaterThan(410);
    else {
      expect(Math.max(short[0], long[0])).toBeLessThan(100);
      expect(long[1] - short[1]).toBeGreaterThan(75);
    }
    return { short, long };
  },
  "technique/map-emil-building-a-drawer-component-4": async (page, scope, avoid) => {
    const trigger = scope.getByRole("button", { name: "打开装订工单" });
    await trigger.click();
    const dialog = page.getByRole("dialog");
    const handle = dialog.getByRole("button", { name: "横拖把手" });
    const box = await handle.boundingBox();
    const x = box.x + 15, y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 125, y, { steps: 12 });
    await page.mouse.up();
    const readout = await dialog.getByRole("status").textContent();
    const match = readout.match(/(\d+) 次指针更新 · 长列表提交 (\d+) 次/);
    expect(Number(match[1])).toBeGreaterThan(4);
    expect(Number(match[2]) > 0).toBe(avoid);
    const list = dialog.locator(".render-drawer-scroll");
    await list.hover();
    await page.mouse.wheel(0, 500);
    await expect.poll(() => list.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    return { readout };
  },
  "recipe/book-drawer-layering": async (page, scope, avoid) => {
    await scope.getByRole("button", { name: "打开校对清单" }).click();
    const dialog = page.getByRole("dialog");
    const header = dialog.locator("header");
    const before = await header.evaluate((node) => getComputedStyle(node).backgroundColor);
    await dialog.getByLabel("暗色面板").check();
    const after = await header.evaluate((node) => getComputedStyle(node).backgroundColor);
    expect(before).not.toBe(after);
    const layer = await dialog.evaluate((node) => ({
      panel: getComputedStyle(node).backgroundColor,
      width: node.getBoundingClientRect().width,
      shadow: getComputedStyle(node).boxShadow,
    }));
    expect(layer.panel === after).toBe(avoid);
    await dialog.getByLabel("交付单").check();
    await expect(dialog.getByRole("button", { name: "保存清单" })).toBeVisible();
    await dialog.getByRole("button", { name: "保存清单" }).click();
    await expect(scope.locator("output")).toHaveText("本地清单已保存");
    await expect(dialog).toBeHidden();
    await scope.getByRole("button", { name: "打开校对清单" }).click();
    const checkbox = dialog.getByLabel("交付单");
    await expect(checkbox).toBeChecked();
    await checkbox.uncheck();
    await dialog.getByRole("button", { name: "取消", exact: true }).click();
    await expect(dialog).toBeHidden();
    await scope.getByRole("button", { name: "打开校对清单" }).click();
    await expect(checkbox).toBeChecked();
    await dialog.getByRole("button", { name: "取消", exact: true }).click();
    await expect(dialog).toBeHidden();
    return { before, after, layer, saveRestored: true, discardedDraft: true };
  },
  "principle/book-photo-quality": async (_page, scope, avoid) => {
    await scope.getByRole("button", { name: "确认封面构图" }).click();
    await expect(scope.getByRole("status")).toContainText(avoid ? "按占位图确认" : "按交付照片确认");
    if (avoid) await scope.getByRole("button", { name: "试放实际交付图" }).click();
    await scope.locator("input[type=file]").setInputFiles("public/grace-hopper.jpg");
    const photo = scope.getByRole("img", { name: "grace-hopper.jpg" });
    await expect(photo).toBeVisible();
    const slider = scope.getByRole("slider", { name: "裁切焦点" });
    await slider.press("End");
    await expect.poll(() => photo.evaluate((node) => getComputedStyle(node).objectPosition)).toBe("50% 100%");
  },
};

const records = [];
try {
  for (const [id, execute] of Object.entries(cases)) {
    const component = id.split("/").at(-1);
    const catalog = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
    const entry = catalog.find((unit) => unit.id === id);
    const manifest = JSON.parse(fs.readFileSync(entry.manifestPath));
    const context = await browser.newContext({
      viewport: { width: 1180, height: 780 }, recordVideo: { dir: folder },
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const variant of ["recommended", "avoid", "comparison"]) {
      const route = "/" + manifest[variant + "Examples"][0].path;
      const record = { id, variant, route };
      try {
        await page.goto(host + route);
        const labs = page.locator(".stage-content .fn-lab");
        await expect(labs).toHaveCount(variant === "comparison" ? 2 : 1);
        record.details = variant === "comparison" ? [
          await execute(page, labs.first(), false), await execute(page, labs.last(), true),
        ] : [await execute(page, labs.first(), variant === "avoid")];
        expect(errors).toEqual([]);
        record.status = "PASS";
        await page.screenshot({ path: path.join(folder, component + "-" + variant + ".png") });
      } catch (error) {
        record.status = "FAIL";
        record.error = String(error);
        process.exitCode = 1;
      }
      records.push(record);
    }
    const video = page.video();
    await context.close();
    await video.saveAs(path.join(folder, component + ".webm"));
    await video.delete();
  }
} finally {
  fs.writeFileSync(path.join(folder, "results.json"), JSON.stringify({ host, browser: browser.version(), records }, null, 2) + "\n");
  console.log(records.filter((record) => record.status === "FAIL"));
  await browser.close();
}
