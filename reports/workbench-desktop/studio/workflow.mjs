import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url)),
  host = process.env.STUDIO_URL || "http://127.0.0.1:5783",
  b = await chromium.launch({ channel: "chrome" }),
  ctx = await b.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir, size: { width: 1440, height: 900 } },
  }),
  p = await ctx.newPage(),
  f = p.frameLocator("iframe").first(),
  d = p.locator(".workspace-dock"),
  result = {};
async function draw() {
  const r = p.waitForResponse(
    (r) =>
      r.url().endsWith("/api/studio/draw") && r.request().method() === "POST",
  );
  await p.locator(".panel").getByRole("button", { name: "抽一个版本" }).click();
  const v = await (await r).json();
  expect(v.id).toBeTruthy();
  await expect(p.locator(".window iframe").first()).toHaveAttribute(
    "title",
    "可操作预览 " + v.id,
  );
  return v;
}
try {
  await p.goto(host + "/workbench/studio/?project=portrait&version=A");
  const card = f.locator("[data-studio-id=portrait-open-motion]");
  await card.waitFor();
  expect(await p.locator("iframe").boundingBox()).toEqual({
    x: 0,
    y: 0,
    width: 1440,
    height: 900,
  });
  await p.screenshot({ path: dir + "full.png" });
  await card.focus();
  await p.keyboard.press("Alt+a");
  await d.waitFor();
  await p.keyboard.press("Alt+a");
  await expect(d).toBeHidden();
  await card.click();
  await f.locator(".PhotoView-Portal").waitFor();
  await p.keyboard.press("Escape");
  await card.focus();
  await p.keyboard.press("Alt+a");
  await d.getByRole("button", { name: "框选范围" }).click();
  const el = f.locator("[data-studio-id=portrait-caption-motion]"),
    box = await el.boundingBox();
  await p.mouse.move(box.x - 2, box.y - 2);
  await p.mouse.down();
  await p.mouse.move(box.x + box.width + 2, box.y + box.height + 2, {
    steps: 12,
  });
  await p.mouse.up();
  await p.locator(".panel").waitFor();
  result.first = await draw();
  await p.locator(".panel").getByRole("button", { name: "收起面板" }).click();
  await p.keyboard.press("Alt+d");
  result.second = await draw();
  expect(result.second.parent).toBe(result.first.id);
  await p.locator(".panel").getByRole("button", { name: "收起面板" }).click();
  await p.getByRole("button", { name: "上一个候选" }).click();
  await expect(p.locator(".window iframe")).toHaveAttribute(
    "title",
    "可操作预览 " + result.first.id,
  );
  await p.keyboard.press("Alt+d");
  result.branch = await draw();
  expect(result.branch.parent).toBe(result.first.id);
  await p.locator(".panel").getByRole("button", { name: "收起面板" }).click();
  await d.getByRole("button", { name: "评论", exact: true }).click();
  await f.locator("h1").click();
  const form = p.locator(".pin-form");
  const note =
    "桌面走查 · " + new Date().toISOString() + " · 标题请保持现有字形。";
  await form.getByLabel("原处评论").fill(note);
  const cr = p.waitForResponse((r) => r.url().endsWith("/comment"));
  await form.getByRole("button", { name: "保存批注" }).click();
  result.comment = await (await cr).json();
  await p.reload();
  await p.locator(".workspace-hint").click();
  await d.getByRole("button", { name: "讨论" }).click();
  const article = p.locator(".panel article").filter({ hasText: note });
  await article.getByRole("button", { name: "定位", exact: true }).click();
  await expect(f.locator(".ring")).toBeAttached();
  await p.screenshot({ path: dir + "relocate.png" });
  await p.locator(".panel").getByRole("button", { name: "收起面板" }).click();
  await d.getByRole("button", { name: "评论", exact: true }).click();
  await expect(f.locator("html")).toHaveAttribute(
    "data-studio-mode",
    "comment",
  );
  await p.mouse.click(14, 64);
  await form
    .getByLabel("原处评论")
    .fill("空白处走查 · " + new Date().toISOString());
  const bc = p.waitForResponse((r) => r.url().endsWith("/comment"));
  await form.getByRole("button", { name: "保存批注" }).click();
  result.blank = await (await bc).json();
  const state = await (
    await p.request.get(host + "/api/studio/state?project=portrait")
  ).json();
  result.comments = state.comments.filter((c) =>
    [result.comment.id, result.blank.id].includes(c.id),
  );
  expect(result.comments.every((c) => c.target.point && c.route)).toBeTruthy();
  result.pass = true;
  console.log(result.first.scope, result.second.parent, result.branch.parent);
} finally {
  await fs.writeFile(dir + "workflow.json", JSON.stringify(result, null, 2));
  const vid = p.video();
  await ctx.close();
  await fs.rename(await vid.path(), dir + "workflow.webm");
  await b.close();
}
