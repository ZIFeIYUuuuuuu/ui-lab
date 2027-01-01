import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { session, sleep, hosts } from "./session.mjs";
import { pick, guest, measureLayout } from "./native.mjs";
import { snapshot } from "./receipts.mjs";
const run = process.argv[2] ?? "before";
assert.match(run, /^[\w-]+$/);
const root = path.resolve("reports/shell-2026-12-27", run);
fs.mkdirSync(root, { recursive: true });
const baseline = hosts.map(snapshot);
const s = await session("shell-study");
const { page, button, state, waitFor } = s;
const report = { layouts: {}, shell: {}, errors: s.errors, baseline };
const write = (file, value) =>
  fs.writeFileSync(
    path.join(root, file + ".json"),
    JSON.stringify(value, null, 2),
  );
const capture = async (name) => {
  const live = await state();
  if (live.active && (await page.locator(".native-slot").count()))
    report.layouts[name] = await measureLayout(s);
  report.shell[name] = await page.evaluate(() => {
    const visible = (el) =>
      el.checkVisibility() && !!el.getBoundingClientRect().width;
    const q = (sel) => [...document.querySelectorAll(sel)].filter(visible);
    return {
      viewport: [innerWidth, innerHeight],
      buttons: q("button").length,
      clips: q(
        ".toolbar,.sidebar,.inspector,.draw-footer,.versions,.deck,.panel-tabs,.explorer,.statusbar,.scroll-pane,.side-content,.task-status,.location,.coach",
      )
        .filter((el) => el.scrollWidth - el.clientWidth > 2)
        .map((el) => [el.className, el.scrollWidth - el.clientWidth]),
      scroll: q(".scroll-pane,.side-content,.explorer").map((el) => [
        el.className,
        el.clientHeight,
        el.scrollHeight,
      ]),
      focus: document.activeElement?.tagName,
    };
  });
  await s.capture(path.join(root, name + ".png"));
  console.log("Captured", name, report.shell[name].clips);
};
async function inspectShell() {
  // Run UI Lab's production surveying code in a separate world on the Electron shell.
  // Only anonymous layout characteristics reach the model via diagnose().
  const entry = path.resolve("desktop/dist/main/shell-audit.mjs");
  const { build } = createRequire(path.resolve("desktop/package.json"))(
    "esbuild",
  );
  await build({
    stdin: {
      contents:
        'export {loadLab,previewSource} from "./lab"; export {diagnose} from "./diagnosis";',
      resolveDir: path.resolve("desktop/src/main"),
    },
    bundle: true,
    format: "esm",
    platform: "node",
    packages: "external",
    outfile: entry,
  });
  const { loadLab, previewSource, diagnose } = await import(
    pathToFileURL(entry)
  );
  const lab = await loadLab();
  const shell = {
    async survey() {
      const rows = await s.app.evaluate(
        ({ BrowserWindow }, script) =>
          BrowserWindow.getAllWindows()[0].webContents.executeJavaScriptInIsolatedWorld(
            742,
            [{ code: script + ".survey()" }],
          ),
        previewSource,
      );
      write("shell-survey", rows);
      return rows;
    },
  };
  const connected = await waitFor(
    (v) => v.connection.phase !== "connecting",
    90000,
  );
  console.log("Connection", connected.connection.phase);
  const viewState = await page.evaluate(async () => {
    const { state } = await window.workbench.start();
    return { connection: { models: state.connection.models } };
  });
  viewState.diagnosis = { running: true, rows: [], tokens: 0 };
  try {
    await diagnose(
      shell,
      lab,
      viewState,
      new AbortController().signal,
      () => {},
    );
    viewState.diagnosis.running = false;
    write("shell-diagnosis", viewState.diagnosis);
    console.log(
      "UI Lab diagnosis",
      viewState.diagnosis.thread,
      viewState.diagnosis.rows.length,
    );
  } finally {
    lab.client.disconnect();
  }
}
try {
  await s.resize(1440, 900);
  report.app = await s.app.evaluate(({ app }) => ({
    version: app.getVersion(),
    packaged: app.isPackaged,
    electron: process.versions.electron,
  }));
  await page.locator(".explorer").waitFor();
  await capture("home");
  await s.mount("Fieldnotes");
  await capture("workspace");
  await pick(s, ".filter-tabs button:nth-child(2)", 0.35, 0.45);
  await page.locator(".selection .text-action").first().click();
  await waitFor((v) => v.target?.selector === "div.filter-tabs");
  await capture("selected");
  if (process.argv.includes("--audit"))
    await inspectShell().catch((e) => {
      report.diagnosisError = String(e).slice(0, 180);
      console.log(report.diagnosisError);
    });
  await button("组件").click();
  await capture("library");
  await page.getByLabel("搜索组件").fill("tabs/sliding-segmented");
  await page.locator('[data-reference="tabs/sliding-segmented"]').click();
  await waitFor((v) => v.references.includes("tabs/sliding-segmented"));
  await button("抽卡").click();
  await button("快速预览").click();
  await button("1 版").click();
  await button("预览 1 版").click();
  await waitFor((v) => v.current !== "original");
  await capture("quick");
  await button("并排比较").click();
  await waitFor((v) => v.compare);
  await capture("compare");
  await button("退出并排").click();
  await waitFor((v) => !v.compare);
  await s.resize(1280, 800);
  await capture("compact");
  await button("普通动态").click();
  await waitFor((v) => v.motion === "reduce");
  await button("任务").click();
  await capture("jobs");
  await button("抽卡").click();
  await s.mount("Moyag OS");
  await capture("moyag");
  await s.resize(1920, 1080);
  await capture("wide");
  await s.resize(1440, 900);
  await capture("moyag-1440");
  assert.equal(s.errors.length, 0);
  report.ok = true;
} catch (e) {
  await s.capture(path.join(root, "stopped.png")).catch(() => {});
  throw e;
} finally {
  await s.close();
  report.final = hosts.map(snapshot);
  write("checks", report);
  assert.deepEqual(baseline, report.final);
}
