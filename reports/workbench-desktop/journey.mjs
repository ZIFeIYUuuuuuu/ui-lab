import { chromium, expect } from "@playwright/test";
import fs from "node:fs";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:5783",
  dir = "reports/workbench-desktop",
  id = "358dc0dd-31e4-4e8e-ba37-3efd003140d8",
  pid = "motion-" + id;
const br = await chromium.launch({ channel: "chrome" }),
  ctx = await br.newContext({
    viewport: { width: 1440, height: 960 },
    recordVideo: { dir, size: { width: 1440, height: 960 } },
  }),
  p = await ctx.newPage(),
  vid = p.video(),
  host = "/workbench/motion/results/" + id + "/index.html";
const dock = p.getByRole("navigation", { name: "工作工具" }),
  btn = (n) =>
    p.getByRole("button", { name: n, exact: true }).filter({ visible: true }),
  tool = (n) => dock.getByRole("button", { name: n, exact: true }),
  f = p.frameLocator("iframe").last(),
  state = async () =>
    (await ctx.request.get(base + "/api/studio/state?project=" + pid)).json();
const geometry = async (frame) =>
  frame.locator("#portrait").evaluate((el) => {
    const c = getComputedStyle(el.querySelector("strong")),
      im = getComputedStyle(el.querySelector("img"));
    return {
      color: c.color,
      weight: c.fontWeight,
      padding: c.padding,
      crop: [im.width, im.height, im.objectFit, im.objectPosition],
      asset: el.querySelector("img").getAttribute("src"),
    };
  });
async function act(n, action) {
  const req = p.waitForResponse(
    (r) =>
      r.url().endsWith("/api/studio/" + action) &&
      r.request().method() === "POST",
  );
  await btn(n).click();
  const out = await (await req).json();
  assert(!out.error, out.error);
  return out;
}
try {
  await p.goto(base + host);
  await p.locator("#portrait img").waitFor();
  const before = await geometry(p);
  await p.screenshot({ path: dir + "/journey-before.png" });
  await p.goto(base + "/workbench/");
  await p
    .getByRole("link", { name: /立即使用/ })
    .first()
    .click();
  await p
    .locator("#projects button")
    .filter({
      has: p.getByText("/Users/zifeiyu/Desktop/ui-lab", { exact: true }),
    })
    .click();
  await p.locator("#page").selectOption(pid);
  await p.locator("#open").click();
  await p.waitForURL("**/studio/**");
  await f.locator("#portrait").waitFor();
  await p.keyboard.press("Alt+a");
  await dock.waitFor();
  await f.locator("#portrait strong").click();
  await tool("抽卡").click();
  await p.getByLabel("照片裁切").check();
  const b = await act("抽一个版本", "draw");
  assert.equal(b.id, "B");
  await p.waitForURL("**/*version=B*");
  await f.locator("#portrait").waitFor();
  const wanted = await geometry(f);
  const c = await act("抽一个版本", "draw");
  assert.equal(c.id, "C");
  await p.waitForURL("**/*version=C*");
  await tool("评论").click();
  await f.locator("#portrait strong").click();
  await p
    .getByRole("button", { name: "取消", exact: true })
    .filter({ visible: true })
    .click();
  await btn("上一个候选").click();
  await p.waitForURL("**/*version=B*");
  await tool("评论").click();
  await f.locator("#portrait strong").click();
  await p
    .getByRole("textbox", { name: "原处评论" })
    .fill("只把名字改成深青色 #234d46，保留照片裁切和原来的打开、返回动效。");
  await act("保存批注", "comment");
  await tool("应用").click();
  const job = await act("应用到项目", "apply");
  fs.writeFileSync(dir + "/journey-job.json", JSON.stringify(job));
  await act("应用到项目", "apply");
  await expect
    .poll(
      async () => {
        const j = (await state()).jobs.find((x) => x.id === job.id);
        if (j.status === "failed") throw Error(j.error);
        return j.status;
      },
      { timeout: 480000, intervals: [1500] },
    )
    .toBe("review");
  await p.goto(base + host);
  await p.locator("#portrait img").waitFor();
  const after = await geometry(p);
  assert.equal(after.color, "rgb(35, 77, 70)");
  assert.equal(after.weight, wanted.weight);
  assert.equal(after.padding, wanted.padding);
  assert.deepEqual(after.crop, before.crop);
  await p.screenshot({ path: dir + "/journey-after.png" });
  await p.locator("#portrait").click();
  await p.locator("dialog[open]").waitFor();
  await p.keyboard.press("Escape");
  await p.locator("dialog[open]").waitFor({ state: "detached" });
  await p.goto(base + "/workbench/studio/?project=" + pid + "&version=B");
  await p.locator(".workspace-hint").waitFor();
  await p.keyboard.press("Alt+a");
  await tool("应用").click();
  await act("确认复查完成", "review");
  fs.writeFileSync(
    dir + "/journey.json",
    JSON.stringify(
      {
        before,
        wanted,
        after,
        job: job.id,
        B: b.id,
        C: c.id,
        parentOfC: (await state()).versions.find((x) => x.id === "C").parent,
      },
      null,
      2,
    ),
  );
} finally {
  await ctx.close();
  await vid.saveAs(dir + "/journey.webm");
  await br.close();
}
