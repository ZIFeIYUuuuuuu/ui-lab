import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const [site, label, mode] = process.argv.slice(2);
const mobile = mode === "--mobile";
const settings = mobile ? {viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:"reduce"} : {viewport:{width:1280,height:850}};
assert(site && /^[a-z][a-z0-9-]*$/.test(label || ""), "Expected site URL and run label");
const read = (name) => JSON.parse(fs.readFileSync(name, "utf8"));
const index = read("catalog/knowledge-index.json");
const examples = read("catalog/example-registry.json");
const root = "reports/quality-evolution";
const browser = await chromium.launch({ channel: "chrome" });
const queue = [
  ...index.map((unit) => ({ id: unit.id, name: unit.name, route: "/#/knowledge/" + unit.id, kind: "detail" })),
  ...examples.map((example) => ({ id: example.knowledgeId, route: "/" + example.path, kind: example.variant, exampleId: example.id })),
];
const results = [];
async function inspect() {
  const context = await browser.newContext(settings);
  const page = await context.newPage();
  page.setDefaultTimeout(6500);
  try {
    for (let job; (job = queue.shift()); ) {
      const result = { ...job, errors: [], failedRequests: [] };
      const onError = (error) => result.errors.push(error.message);
      const onResponse = (response) => {
        if (response.status() >= 400) result.failedRequests.push({ status: response.status(), url: response.url() });
      };
      page.on("pageerror", onError);
      page.on("response", onResponse);
      try {
        const response = await page.goto(new URL(job.route, site).href);
        if (response || job.kind !== "detail") assert.equal(response?.status(), 200);
        result.httpStatus = response?.status() ?? "same-document navigation";
        const stage = page.locator(".stage-content");
        if (job.kind === "detail") {
          assert.equal((await page.locator(".detail-heading h1").innerText()).trim(), job.name);
          await page.locator(".article h2").first().waitFor();
          assert((await page.locator(".article").innerText()).trim().length > 180);
          const source = page.getByLabel("源码文件");
          await source.waitFor();
          assert((await source.locator("option").count()) >= 3);
        } else {
          assert.equal(await page.locator("body").getAttribute("data-unit"), job.id);
          assert.equal(await page.locator("body").getAttribute("data-variant"), job.kind);
        }
        await stage.locator(":scope > :not(.stage-loading):not([role=alert])").first().waitFor({ state: "attached" });
        result.contentElements = await stage.locator("*").count();
        assert(result.contentElements > 1);
        if (mobile) {
          result.horizontalOverflow = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
          assert(result.horizontalOverflow <= 1, "Page overflows the 390px viewport");
        }
        assert.deepEqual(result.errors, []);
        assert.deepEqual(result.failedRequests, []);
        result.status = "PASS";
      } catch (error) {
        result.status = "FAIL";
        result.error = String(error).slice(0, 1000);
      } finally {
        page.off("pageerror", onError);
        page.off("response", onResponse);
        results.push(result);
      }
    }
  } finally {
    await context.close();
  }
}
try {
  await Promise.all(Array.from({ length: 4 }, inspect));
  results.sort((a, b) => a.route.localeCompare(b.route));
  const failed = results.filter((item) => item.status === "FAIL");
  const summary = { browser: browser.version(), site, settings, checked: results.length, failed: failed.length, results };
  fs.writeFileSync(path.join(root, "routes-" + label + ".json"), JSON.stringify(summary, null, 2) + "\n");
  console.log("Checked " + results.length + " routes, " + failed.length + " failures");
  for (const failure of failed) console.log(failure.route, failure.error);
  if (failed.length) process.exitCode = 1;
} finally {
  await browser.close();
}
