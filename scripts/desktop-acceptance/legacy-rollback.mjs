import { chromium } from "@playwright/test";
import fs from "node:fs";
import assert from "node:assert/strict";
import path from "node:path";
import { hash as sha256 } from "../../workbench/next/host.mjs";

const directory = path.resolve("workbench/.local/desktop-hosts/Moyag OS");
const origin = "http://127.0.0.1:5893";
const project = "next-" + sha256(directory).slice(0, 16);
const out = "reports/desktop-2026-12-22/phase1";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    serviceWorkers: "block",
  });
  page.setDefaultTimeout(25000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.name));
  await page.route("**/*", (route) => {
    const request = route.request(),
      url = new URL(request.url());
    const read =
      request.method() === "GET" &&
      [origin, "http://127.0.0.1:5895"].includes(url.origin) &&
      !url.pathname.startsWith("/api/");
    const studio =
      request.method() === "POST" &&
      url.origin === origin &&
      url.pathname.startsWith("/api/studio/") &&
      !url.pathname.endsWith("/commit");
    return read ||
      studio ||
      (request.method() === "GET" &&
        url.origin === origin &&
        url.pathname.startsWith("/api/studio/"))
      ? route.continue()
      : route.abort();
  });
  await page.goto(
    origin + "/workbench/studio/?project=" + project + "&tools=1&v=original",
  );
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await click("整页");
  const scope = page.locator(".nl-scope");
  console.log("slots", await scope.locator("option").allTextContents());
  await scope.selectOption({ label: "欢迎语" });
  await page
    .getByText(/锁定不想改的部分/)
    .first()
    .click();
  await click("锁住「欢迎语」");
  await page.getByRole("button", { name: "解除「欢迎语」" }).waitFor();
  await scope.selectOption({ label: "登录表单" });
  await page.getByText("手调一项", { exact: true }).click();
  await page.getByLabel("要手调的属性").selectOption("padding");
  const range = page.getByRole("slider", { name: "内距" });
  await range.press("End");
  await click("试用");
  const alert = page.locator(".nl-notice.bad");
  await alert.waitFor({ timeout: 9500 });
  await page.locator('.next-lab[data-presented="original"]').waitFor();
  await page.waitForTimeout(500);
  const caption = await page.locator(".nl-now").first().innerText();
  const message = await alert.innerText();
  console.log("rollback", caption, message);
  assert.ok(message.includes("锁定"));
  assert.ok(caption.includes("原版") && !/(^|\n)\s*·\s*原版/.test(caption));
  await page.screenshot({ path: out + "/legacy-rollback.png" });
  fs.writeFileSync(
    out + "/legacy-rollback.json",
    JSON.stringify(
      { browser: browser.version(), caption, message, errors },
      null,
      2,
    ),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
