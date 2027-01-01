import { session, sleep } from "./session.mjs";
import { pick, guest, measureLayout } from "./native.mjs";
import { write } from "./receipts.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = "reports/p0-2026-12-23/cases-" + Date.now();
fs.mkdirSync(dir, { recursive: true });
const s = await session("continuous0");
try {
  await s.resize(1440, 870);
  await s.mount("Fieldnotes");
  const original = await guest(s);
  const target = await pick(s, ".catalog-count", 0.43, 0.45);
  await s.page
    .locator(".coach summary")
    .filter({ hasText: "设计方法" })
    .click();
  const record = [];
  for (const [term, count] of [
    ["可中断过渡", 1],
    ["操作的视觉层级", 2],
  ]) {
    await s.page.getByLabel("搜索设计方法").fill(term);
    await s.page
      .locator(".method summary")
      .filter({ hasText: term })
      .first()
      .click();
    for (const button of ["操作案例", "正反对照"]) {
      const prior = (await s.state()).demo;
      await s.button(button).click();
      const u = await s.waitFor(
        (v) => (v.demo !== prior && v.demo) || v.notice?.level === "error",
        60000,
      );
      if (!u.demo) throw Error(u.notice.message);
      const page = await guest(s);
      await page.locator("[data-demo-ready]").waitFor();
      await sleep(450);
      assert.equal(
        await page.locator(".stage-tools a,.standalone header a").count(),
        0,
      );
      assert.equal(await page.locator("[role=alert]").count(), 0);
      if (count === 1) {
        const buttons = page.locator(".fn-lab .fn-row button");
        await buttons.nth(1).click();
        await buttons.nth(2).click();
        await page
          .locator(".fn-lab output")
          .first()
          .filter({ hasText: "第 3 页" })
          .waitFor();
      }
      const file =
        count + "-" + (button === "操作案例" ? "live" : "compare") + ".png";
      await s.capture(dir + "/" + file);
      record.push({
        term,
        button,
        file,
        demo: u.demo,
        layout: await measureLayout(s),
      });
    }
    await s.button("演示中 · 返回项目").click();
    await s.waitFor((v) => !v.demo);
    assert.equal(await guest(s), original);
    assert.equal((await s.state()).target.selector, target.selector);
  }
  write(dir, "cases.json", record);
  console.log("PASS", record.length, dir);
} finally {
  await s.close();
}
