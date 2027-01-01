// Run with a separate UI_LAB_PROFILE. All model calls originate from Studio.
import { chromium } from "@playwright/test";
import fs from "node:fs";
import assert from "node:assert/strict";
const origin = "http://127.0.0.1:5893";
const dir = "reports/desktop-2026-12-22/phase1";
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const rounds = [];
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
      /^\/api\/(studio|project-library)\//.test(url.pathname);
    return read || studio ? route.continue() : route.abort();
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  page.on("pageerror", (error) => console.error(error.message.slice(0, 130)));
  await page.goto(
    origin + "/workbench/studio/?project=sheet-portrait&tools=1&v=original",
  );
  await button("整页").click();
  await page.locator(".nl-scope").selectOption({ label: "图像与说明" });
  await button("Codex 创作").click();
  await page
    .getByLabel("设计意图")
    .fill(
      "为这张真实肖像做三种不同的档案展签。保留原图与原有放大入口，尝试在其中一版的相纸底色上用 background-blend-mode:multiply 叠印，另外两版分别用边线与留白建立层次。",
    );
  await page.locator('select[aria-label="思考程度"]').selectOption("low");
  for (let step = 0; step < 2; step++) {
    const response = page.waitForResponse(
      (res) => res.url() === origin + "/api/studio/draw",
    );
    if (!step) await page.locator(".nl-sticky .nl-black").click();
    else await button("换一组 · 沿用起点").click();
    const submitted = await (await response).json();
    if (!submitted.job) throw Error(submitted.error || "no job");
    const id = submitted.job;
    console.log("submitted", id);
    const record = "reports/workbench-runs/" + id + "/";
    const json = (file) => JSON.parse(fs.readFileSync(record + file, "utf8"));
    for (let i = 0; i < 500 && json("status.json").status === "running"; i++)
      await page.waitForTimeout(1000);
    const status = json("status.json");
    console.log(status.status, status.phase);
    assert.equal(status.status, "complete");
    const validation = json("validation.json"),
      dedup = json("deduplication.json");
    const events = fs
      .readFileSync(record + "events.jsonl", "utf8")
      .trim()
      .split("\n")
      .map((row) => JSON.parse(row));
    const candidates = json("candidates.json").map((v) => ({
      id: v.id,
      name: v.name,
    }));
    assert.ok(events.some((event) => event.type === "turn.completed"));
    await page
      .locator(".nl-mini-btns [aria-pressed=true] b")
      .first()
      .waitFor({ timeout: 18000 });
    await page
      .locator('.next-lab[data-presented^="' + id + '"]')
      .waitFor({ timeout: 18000 });
    await page.screenshot({ path: dir + "/codex-" + step + ".png" });
    rounds.push({
      id,
      validation,
      dedup,
      candidates,
      events,
      exclude: json("manifest.json").options.exclude,
    });
    fs.writeFileSync(dir + "/codex.json", JSON.stringify(rounds, null, 2));
    console.log(validation);
  }
  assert.ok(rounds[1].exclude.includes(rounds[0].id));
  const fingerprints = rounds.flatMap((row) =>
    row.dedup.filter((item) => item.accepted).map((item) => item.fingerprint),
  );
  assert.equal(new Set(fingerprints).size, fingerprints.length);
} finally {
  await browser.close();
}
