import { session, sleep, evidence, hosts } from "./session.mjs";
import { guest, pick, point, measureLayout } from "./native.mjs";
import { snapshot, write } from "./receipts.mjs";
import assert from "node:assert/strict";
if (!process.env.UI_LAB_PACKAGED || !process.env.UI_LAB_BUNDLED_NODE)
  throw Error("必须直接打开打包版");
const s = await session("local");
const info = { windows: [], errors: s.errors, at: new Date().toISOString() };
try {
  await s.resize(1440, 870);
  info.app = await s.app.evaluate(({ app }) => ({
    name: app.getName(),
    version: app.getVersion(),
    packaged: app.isPackaged,
    runtime: process.versions.electron,
  }));
  assert.ok(info.app.packaged);
  console.log(info.app);
  await s.mount("Moyag OS");
  const target = await pick(s, ".lg-methods button:last-child", 0.37, 0.45);
  info.picked = target.selector;
  await s.capture(evidence + "/phase4/app-next.png");
  info.windows.push(await measureLayout(s));
  await s.mount("Fieldnotes");
  info.connection = (
    await s.waitFor((state) => state.connection.phase === "online", 60000)
  ).connection;
  await s.button("重开留用版").click();
  const restored = await s.waitFor(
    (state) =>
      state.task?.status === "complete" ||
      state.task?.status === "error" ||
      state.notice?.level === "error",
    48000,
  );
  assert.equal(restored.task?.status, "complete");
  assert.equal(restored.task.tokens, 0);
  const page = await guest(s);
  await page.locator("[data-uil-scope]").waitFor();
  info.reopened = restored.saved;
  await sleep(360);
  await s.capture(evidence + "/phase4/app-fieldnotes.png");
  await s.button("1 版").click();
  await s.button("收起工作面板").click();
  await s.button("展开右栏").click();
  assert.equal(await s.button("1 版").getAttribute("aria-pressed"), "true");
  await page.locator(".search-label input").focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Alt+ArrowRight");
  await sleep(300);
  assert.equal((await s.state()).current, restored.current);
  const { x, y } = await point(s, ".catalog-heading h1");
  await page.mouse.click(x, y);
  await page.keyboard.press("ArrowLeft");
  await s.waitFor((current) => current.current === "original", 5500);
  await page.keyboard.press("ArrowRight");
  await s.waitFor((current) => current.current === restored.current, 5500);
  await page.keyboard.press("Alt+a");
  await s.waitFor((current) => current.picking, 5500);
  await page.keyboard.press("Escape");
  await s.waitFor((current) => !current.picking, 5500);
  info.keyboard = {
    editsKept: true,
    fieldProtected: true,
    hostArrows: true,
    optionPickAndEscape: true,
  };
  console.log("Host and shell keyboard checks passed");
  info.windows.push(await measureLayout(s));
} finally {
  await s.close();
  info.snapshots = hosts.map(snapshot);
  write(evidence + "/phase4", "packaged.json", info);
  assert.ok(info.snapshots.every((row) => row.clean && row.trees === 1));
}
console.log("Packaged macOS smoke passed");
