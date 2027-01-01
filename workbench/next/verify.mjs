import { chromium } from "@playwright/test";
import path from "node:path";

import { auditSurface, compareAudit } from "./audit.ts";

async function inspect(page, p, v, dir, label) {
  const url = new URL("/workbench/studio/", p.origin);
  url.searchParams.set("project", p.id);
  url.searchParams.set("v", v.id);
  await page.goto(url.href, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page
    .locator('.next-lab[data-presented="' + v.id + '"],.nl-notice.bad')
    .first()
    .waitFor({ state: "attached", timeout: 22000 });
  if (await page.locator(".nl-notice.bad").count())
    throw Error(await page.locator(".nl-notice.bad").first().innerText());
  const iframe = page
    .frames()
    .find(
      (f) =>
        f.parentFrame() && new URL(f.url()).origin === new URL(p.route).origin,
    );
  if (!iframe) throw Error("预览连接未就绪");
  await iframe.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.waitForTimeout(350);
  const result = await iframe.evaluate(auditSurface, {
    selector: v.target.selector,
    parts: Object.values(v.target.parts),
    protectedTargets: v.regions.map((region) => region.selector),
    locks: v.locks,
  });
  if (label === "candidate")
    await page.screenshot({
      path: path.join(
        dir,
        label +
          "-" +
          page.viewportSize().width +
          (v.reducedMotion === "reduce" ? "-reduce" : "") +
          ".png",
      ),
    });
  return result;
}
export async function verify(p, v, parent, dir) {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const results = [];
    for (const viewport of [
      { width: 1440, height: 1000 },
      { width: 1280, height: 800 },
    ]) {
      for (const reducedMotion of ["no-preference", "reduce"]) {
        const ctx = await browser.newContext({
          viewport,
          reducedMotion,
          serviceWorkers: "block",
        });
        try {
          const server = new URL(p.origin).origin,
            host = new URL(p.route).origin;
          await ctx.route("**/*", (route) => {
            const req = route.request(),
              url = new URL(req.url());
            const read = ["GET", "HEAD"].includes(req.method());
            const studio =
              req.method() === "POST" &&
              url.origin === server &&
              url.pathname.startsWith("/api/studio/");
            return (read && [server, host].includes(url.origin)) || studio
              ? route.continue()
              : route.abort();
          });
          const base = await ctx.newPage(),
            next = await ctx.newPage();
          const errors = [];
          next.on("pageerror", (e) => errors.push(e.message.slice(0, 230)));
          const args = {
            reducedMotion,
            target: v.target,
            regions: v.regions || [],
            locks: v.locks || [],
          };
          const [before, after] = await Promise.all([
            inspect(base, p, { ...args, id: parent.id }, dir, "parent"),
            inspect(next, p, { ...args, id: v.id }, dir, "candidate"),
          ]);
          const { issues: violations } = compareAudit(before, after);
          if (after.motion !== reducedMotion) violations.push("动效偏好未生效");
          if (errors.length) violations.push("预览脚本异常");
          results.push({
            viewport,
            reducedMotion,
            violations,
            checks: after.tested,
            errors,
            before,
            after,
          });
        } finally {
          await ctx.close();
        }
      }
    }
    return {
      browser: browser.version(),
      results,
      ok: results.every((row) => !row.violations.length),
    };
  } finally {
    await browser.close();
  }
}
