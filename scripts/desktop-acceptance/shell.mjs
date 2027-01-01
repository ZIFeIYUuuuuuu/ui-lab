import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { session, evidence, sleep, hosts, clean } from "./session.mjs";
import {
  guest,
  point,
  pick,
  measureLayout,
  chooseReference,
} from "./native.mjs";

const folder = evidence + "/phase2";
const s = await session("shell-check");
const data = { at: new Date().toISOString(), layout: [], complete: false };
const persist = () =>
  fs.writeFileSync(folder + "/electron.json", JSON.stringify(data, null, 2));
try {
  data.versions = await s.app.evaluate(() => ({
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    platform: process.platform,
  }));
  await s.resize(1440, 870);
  await s.mount("Fieldnotes");
  const detected = await s.waitFor(
    (state) => state.connection.phase !== "connecting",
    55000,
  );
  console.log("Codex", detected.connection);
  if (
    detected.connection.phase === "error" ||
    detected.connection.phase === "offline"
  )
    await s.button("Codex 重连").click();
  data.connection = (
    await s.waitFor((state) => state.connection.phase === "online", 55000)
  ).connection;
  data.layout.push(await measureLayout(s));
  await s.capture(folder + "/fieldnotes.png");
  const host = await guest(s);
  await s.button("拾取").click();
  await s.waitFor((state) => state.picking);
  await host.keyboard.press("Escape");
  await s.waitFor((state) => !state.picking);
  console.log("cancel pick passed");
  const heading = await pick(s, ".catalog-heading h1", 0.24, 0.21);
  await s.button("锁定部件").click();
  await s.waitFor((state) => state.locks.length === 1);
  const target = await pick(
    s,
    ".filter-tabs button:nth-child(2)",
    0.46,
    0.5,
    folder + "/overlay.png",
  );
  assert.equal(target.tag, "button");
  assert.equal(
    await host
      .locator(".filter-tabs [aria-pressed=true]")
      .evaluate((el) => el === el.parentElement.firstElementChild),
    true,
  );
  data.pick = {
    heading: heading.selector,
    target: target.selector,
    geometry: target.bounds,
    computed: target.computed,
  };
  await s.page.locator(".selection .text-action").first().click();
  await s.waitFor((state) => state.target?.groupKind === "segments");
  await chooseReference(s, "tabs/rb-rubber-segment");
  assert.equal((await s.state()).track, "source");
  await s.button("快速预览").click();
  await s.waitFor((state) => state.track === "quick");
  assert.ok(!(await s.state()).references.includes("tabs/rb-rubber-segment"));
  console.log("preview options", (await s.state()).compatible);
  await s.button("预览 2 版").waitFor();
  assert.ok(await s.button("3 版").isDisabled());
  await s.page.locator(".references button.ref-row").first().click();
  await s.button("预览 1 版").waitFor();
  assert.ok(await s.button("2 版").isDisabled());
  await s.page.locator(".references button.ref-row").first().click();
  await s.button("预览 2 版").click();
  const draw = await s.waitFor(
    (state) => state.current !== "original" || state.notice?.level === "error",
  );
  if (draw.notice?.level === "error") throw Error(draw.notice.message);
  data.quick = draw.cards;
  assert.equal(draw.cards.length, 2);
  assert.equal(draw.cards[0].audit.length, 2);
  const first = draw.current;
  await s.page.keyboard.press("ArrowRight");
  const next = await s.waitFor(
    (state) => state.current !== first && state.current !== "original",
  );
  assert.equal(next.cards[1].id, next.current);
  data.keyboard = [first, next.current];
  await s.button("留用").click();
  await s.waitFor((state) => state.kept === next.current);
  console.log(
    "pick, lock, references, reduced audit, flip passed",
    data.keyboard,
  );
  await s.capture(folder + "/deck.png");
  await s.button("保存无损截图").click();
  const shot = (
    await s.waitFor((state) => state.notice?.path?.endsWith(".png"))
  ).notice.path;
  fs.copyFileSync(shot, folder + "/native.png");
  await s.button("录制预览").click();
  await s.waitFor((state) => state.recording);
  for (const index of [2, 4, 1]) {
    const { x, y } = await point(
      s,
      ".filter-tabs button:nth-child(" + index + ")",
    );
    await host.mouse.click(x, y);
    await sleep(560);
  }
  await s.button("停止录屏").click();
  const done = await s.waitFor(
    (state) =>
      state.notice?.path?.endsWith(".mkv") || state.notice?.level === "error",
    45000,
  );
  if (done.notice.level === "error") throw Error(done.notice.message);
  const recording = path.dirname(done.notice.path);
  for (const file of ["preview.mkv", "preview.mp4", "frames.json"])
    fs.copyFileSync(path.join(recording, file), folder + "/" + file);
  data.recording = JSON.parse(fs.readFileSync(folder + "/frames.json"));
  assert.ok(data.recording.frames > 2);
  for (const file of ["preview.mkv", "preview.mp4"])
    execFileSync("ffmpeg", [
      "-nostdin",
      "-v",
      "error",
      "-xerror",
      "-i",
      folder + "/" + file,
      "-f",
      "null",
      "-",
    ]);
  console.log("recording", data.recording);
  await s.page.getByLabel("预览视口").selectOption("1280");
  await s.waitFor((state) => state.viewport === 1280);
  await s.resize(1280, 800);
  data.layout.push(await measureLayout(s));
  assert.equal(data.layout.at(-1).views[0].inside.width, 1280);
  await s.capture(folder + "/compact.png");
  await s.button("并排比较").click();
  await s.waitFor((state) => state.compare, 45000);
  await sleep(800);
  data.layout.push(await measureLayout(s));
  assert.equal(data.layout.at(-1).views.length, 2);
  await s.capture(folder + "/paired.png");
  await s.button("专注对比").click();
  data.layout.push(await measureLayout(s));
  await s.capture(folder + "/wide-paired.png");
  await s.button("退出并排").click();
  await s.page.locator(".sidebar").waitFor();
  await s.page.locator(".inspector").waitFor();
  await s.page.getByLabel("预览视口").selectOption("0");
  await s.waitFor((state) => !state.viewport);
  data.layout.push(await measureLayout(s));
  assert.equal(
    data.layout.at(-1).views[0].inside.width,
    data.layout.at(-1).views[0].bounds.width,
  );
  console.log(
    "actual sizes",
    data.layout.map((l) => l.views.map((v) => v.inside.width)),
  );
  await s.page.getByLabel("预览视口").selectOption("1440");
  await s.resize(1920, 1080);
  data.layout.push(await measureLayout(s));
  console.log("wide desktop", data.layout.at(-1).window);
  await s.capture(folder + "/large.png");
  await s.resize(1440, 870);
  await s.mount("Moyag OS");
  const methods = await pick(s, ".lg-methods button:nth-child(2)", 0.45, 0.49);
  data.method = methods.selector;
  await s.capture(folder + "/moyag.png");
  data.layout.push(await measureLayout(s));
  data.clean = hosts.map((host) => clean(host));
  assert.ok(data.clean.every(Boolean));
  assert.deepEqual(s.errors, []);
  data.complete = true;
} finally {
  data.errors = s.errors;
  persist();
  await s.close();
}
