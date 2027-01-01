import { chromium } from "@playwright/test";
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = "reports/desktop-2026-12-22/phase1";
const origin = "http://127.0.0.1:5893";
const batch = JSON.parse(fs.readFileSync(dir + "/codex.json")).at(-1);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    serviceWorkers: "block",
  });
  await page.route("**/*", (route) => {
    const request = route.request(),
      url = new URL(request.url());
    const read = request.method() === "GET" && url.origin === origin;
    const studio =
      request.method() === "POST" &&
      url.origin === origin &&
      url.pathname.startsWith("/api/studio/") &&
      !url.pathname.endsWith("/commit");
    return read || studio ? route.continue() : route.abort();
  });
  page.on("pageerror", (e) => console.error(e.message.slice(0, 160)));
  const attempts = [];
  for (const { id } of batch.candidates) {
    await page.goto(
      origin +
        "/workbench/studio/?project=sheet-portrait&tools=1&preview=1&v=" +
        id,
    );
    await page.locator('.next-lab[data-presented="' + id + '"]').waitFor();
    await page.getByRole("button", { name: "应用", exact: true }).click();
    const response = page.waitForResponse(
      (r) => r.url() === origin + "/api/studio/prepare",
      { timeout: 120000 },
    );
    await page
      .getByRole("button", { name: "查看源码差异", exact: true })
      .click();
    const result = await (await response).json();
    attempts.push({
      id,
      checks: result.checks,
      record: result.record?.id,
      error: result.error,
    });
    if (result.error) {
      console.log("rejected", result.error);
      continue;
    }
    await page.getByRole("button", { name: "确认写入", exact: true }).waitFor();
    assert.equal(result.checks.length, 4);
    assert.equal(
      new Set(result.checks.map((row) => row.width + row.reducedMotion)).size,
      4,
    );
    assert.ok(result.checks.every((row) => !row.violations.length));
    await page.screenshot({ path: dir + "/review.png" });
    console.log("Verified at review step", result.record.id);
    break;
  }
  fs.writeFileSync(dir + "/prepare.json", JSON.stringify(attempts, null, 2));
  assert.ok(attempts.some((item) => item.record));
} finally {
  await browser.close();
}
