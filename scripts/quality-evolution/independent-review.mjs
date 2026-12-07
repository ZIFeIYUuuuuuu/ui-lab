import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const endpoints = process.argv.slice(2);
assert(endpoints.length >= 1, "Pass one or more candidate URLs");
const examples = JSON.parse(fs.readFileSync("catalog/example-registry.json", "utf8"));
const browser = await chromium.launch({ channel: "chrome" });
const reportRoot = path.resolve("reports/quality-evolution/evidence/independent");
const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");
const reviewed = [];

async function isolate(url) {
  const html = await fetch(url).then((response) => {
    assert(response.ok);
    return response.text();
  });
  const fingerprint = hash(html);
  const evidence = path.join(reportRoot, new URL(url).port + "-" + fingerprint.slice(0, 12));
  fs.mkdirSync(evidence, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1240, height: 850 },
    recordVideo: { dir: evidence, size: { width: 992, height: 680 } },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  page.setDefaultTimeout(3500);
  const console = [];
  page.on("pageerror", (error) => console.push({ type: "pageerror", message: error.message }));
  page.on("console", (entry) => {
    if (["warning", "error"].includes(entry.type())) console.push({type: entry.type(), message: entry.text()});
  });
  const findings = [];
  const results = [];
  const runtimeAssets = {};
  page.on("response", (response) => {
    if (response.url().includes("/assets/") && response.url().endsWith(".js")) {
      runtimeAssets[new URL(response.url()).pathname] = response.status();
    }
  });
  try {
    for (const topic of ["book-baseline", "book-line-height", "book-line-length"]) {
      const id = "principle/" + topic;
      for (const variant of ["recommended", "avoid", "comparison"]) {
        const example = examples.find((entry) => entry.knowledgeId === id && entry.variant === variant);
        assert(example);
        const result = { id, variant, url: new URL(example.path, url).href };
        try {
          await page.goto(result.url);
          const stage = page.locator(".stage-content");
          const range = stage.getByRole("slider").first();
          await range.waitFor();
          const title = stage.getByRole("heading", { name: "版心与留白", exact: true }).first();
          const specimen = async () => title.evaluate((heading) => {
            const header = heading.parentElement;
            const card = header.parentElement;
            const css = getComputedStyle(card);
            return {
              label: card.previousElementSibling.textContent.trim(),
              body: card.querySelector("p").textContent.trim(),
              alignItems: getComputedStyle(header).alignItems,
              fontSize: css.fontSize,
              lineHeight: css.lineHeight,
              maxWidth: css.maxWidth,
              letterSpacing: css.letterSpacing,
            };
          });
          result.before = await specimen();
          await range.focus();
          await page.keyboard.press("ArrowRight");
          result.after = await specimen();
          await stage.getByRole("link", { name: "查看排印注记" }).first().click();
          result.note = await stage.getByText("正文与图版分别限宽。").first().isVisible();
          result.screenshot = path.relative(process.cwd(), path.join(evidence, topic + "-" + variant + ".png"));
          await page.screenshot({ path: result.screenshot });
        } catch (error) {
          result.replayError = error.message.split("\n")[0];
        }
        results.push(result);
      }
    }
    for (const variant of ["recommended", "avoid", "comparison"]) {
      const comparable = results.filter((record) => record.variant === variant && record.after);
      if (comparable.length === 3 && comparable.every((record) => JSON.stringify(record.after) === JSON.stringify(comparable[0].after))) {
        findings.push({
          key: "IAR-01", severity: "P1", variant,
          units: comparable.map((record) => record.id),
          observed: "实际字号调整和排印注记操作触发相同变化，且推荐与反例同时改变字基线、行高、行宽、字距和链接装饰。",
        });
      }
    }
    await page.goto(url);
    const input = page.getByPlaceholder("名称、ID 或组件…");
    await input.fill("drawer");
    const resultRows = page.locator(".knowledge-row");
    await resultRows.first().waitFor();
    const catalog = { resultCount: await resultRows.count(), first: await resultRows.first().locator("h2").innerText() };
    await input.fill("principle/book-line-length");
    await resultRows.first().locator("h2 a").click();
    const stage = page.locator(".stage-content");
    await stage.getByRole("slider").first().waitFor();
    const selected = page.getByLabel("源码文件");
    const sourceControl = await selected.inputValue();
    await page.getByRole("button", { name: "复制源码" }).click();
    catalog.clipboardMatchesSource = await page.evaluate(() => navigator.clipboard.readText()) === fs.readFileSync(sourceControl, "utf8");
    const toc = page.getByRole("navigation", { name: "文章章节" });
    catalog.visibleToc = await toc.first().isVisible() || (await toc.count() > 1 && await toc.last().isVisible());
    if (catalog.visibleToc) {
      const nav = (await toc.first().isVisible()) ? toc.first() : toc.last();
      await nav.getByRole("link").nth(1).click();
      catalog.focusedHeading = await page.evaluate(() => ({ tag: document.activeElement?.tagName, text: document.activeElement?.textContent }));
    }
    await page.screenshot({ path: path.join(evidence, "catalog-to-source.png") });
    const record = { url, fingerprint, browser: browser.version(), results, findings, catalog, runtimeAssets, console };
    fs.writeFileSync(path.join(evidence, "run.json"), JSON.stringify(record, null, 2) + "\n");
    reviewed.push(record);
  } finally {
    const video = page.video();
    await context.close();
    await video?.saveAs(path.join(evidence, "interaction.webm"));
    await video?.delete();
  }
}

try {
  for (const url of endpoints) await isolate(url);
  console.log(JSON.stringify(reviewed.map(({ url, fingerprint, catalog, findings, results, console }) => ({
    url, fingerprint, catalog, findings, results: results.map(({ id, variant, replayError }) => ({ id, variant, replayError })), console,
  })), null, 2));
} finally {
  await browser.close();
}
