import { drag, testHost } from "./source-flow.mjs";
import { guest } from "./native.mjs";
import { snapshot } from "./receipts.mjs";
import { _electron as electron } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { hosts, sleep } from "./session.mjs";
const folder = path.resolve("reports/journey-2026-12-28");
const receipt = [];
for (const [index, host] of hosts.entries()) {
  const name = host.id.replaceAll(" ", "-");
  const profile = "journey" + index;
  const script = path.join(folder, name + ".command");
  const content =
    '#!/bin/zsh\nset -eu\ncd "${0:A:h:h:h}"\nexec "$PWD/desktop/dist/UI Lab.app/Contents/MacOS/UI Lab" --profile=' +
    profile +
    ' "$@"\n';
  if (!fs.existsSync(script))
    fs.writeFileSync(script, content, { flag: "wx", mode: 0o700 });
  assert.equal(fs.readFileSync(script, "utf8"), content);
  const app = await electron.launch({
    executablePath: script,
    cwd: folder,
    timeout: 65000,
    env: {
      HOME: process.env.HOME,
      LANG: "en_US.UTF-8",
      PATH: process.env.PATH,
      TMPDIR: path.resolve("workbench/.local/desktop-development/tmp"),
    },
  });
  try {
    const page = await app.firstWindow();
    const runtime = await app.evaluate(({ app }) => ({
      packaged: app.isPackaged,
      storage: app.getPath("userData"),
    }));
    assert.ok(
      runtime.packaged && runtime.storage.endsWith("/" + profile + "/electron"),
    );
    await page.locator(".nav-row").filter({ hasText: host.id }).first().click();
    const state = () =>
      page.evaluate(async () => (await window.workbench.start()).state);
    for (let i = 0; i < 120; i++) {
      if ((await state()).server === "ready") break;
      await sleep(500);
    }
    await page.waitForFunction(
      async () => {
        const s = (await window.workbench.start()).state;
        return s.server === "ready";
      },
      {},
      { timeout: 75000 },
    );
    await sleep(600);
    const node = await page.evaluate(async () => {
      const s = (await window.workbench.start()).state;
      const v = s.versions.findLast((row) => row.name.startsWith("对齐 ·"));
      return (
        v && {
          id: v.id,
          name: v.name,
          engine: v.engine,
          version: "V" + (s.versions.indexOf(v) + 1),
          available: v.available,
        }
      );
    });
    assert.ok(node?.id);
    assert.equal(node?.available, true);
    const linked = fs
      .readdirSync(folder)
      .filter((k) => fs.existsSync(path.join(folder, k, "report.json")))
      .map((k) =>
        JSON.parse(fs.readFileSync(path.join(folder, k, "report.json"))),
      )
      .find((r) => r.aligned === node.id && r.ok);
    assert.ok(linked);
    const prior = (await state()).task?.id;
    await page.getByRole("button", { name: "重开留用版" }).click();
    for (let i = 0; i < 220; i++) {
      const v = await state();
      if (v.notice?.level === "error") throw Error(v.notice.message);
      if (v.task?.id && v.task.id !== prior && v.task.status !== "running")
        break;
      await sleep(500);
    }
    const latest = await state();
    assert.equal(
      latest.cards.find((c) => c.id === latest.current)?.versionId,
      node.id,
    );
    assert.equal(latest.task.tokens, 0);
    const geometry = () =>
      app.evaluate(({ BrowserWindow }) => ({
        views: BrowserWindow.getAllWindows()[0]
          .contentView.children.filter((c) => c.webContents)
          .map((v) => ({ id: v.webContents.id, bounds: v.getBounds() })),
      }));
    const s = { app, page, geometry };
    const native = await guest(s);
    const buttons = native.locator(testHost[host.id].target + " button");
    await buttons.first().waitFor();
    await sleep(400);
    const gesture = await drag(s, host.id);
    await buttons.nth(1).focus();
    await native.keyboard.press("Home");
    await sleep(370);
    assert.equal(await buttons.first().getAttribute("aria-pressed"), "true");
    await buttons.first().focus();
    await native.keyboard.press("End");
    await sleep(370);
    assert.equal(await buttons.last().getAttribute("aria-pressed"), "true");
    const count = await buttons.count();
    await page.locator(".sidebar .tree-link").click();
    await page.locator('[data-version="' + node.id + '"]').click();
    const versions = latest.versions;
    const label = (id) => "V" + (versions.findIndex((v) => v.id === id) + 1);
    const second = versions.find((v) => v.id === linked.parent);
    const first = versions.find((v) => v.id === second.parent);
    receipt.push({
      gesture,
      count,
      second: label(second.id),
      first: label(first.id),
      base: label(first.parent),

      project: host.id,
      profile,
      script: name + ".command",

      ...node,
      matched: linked.verifiedFiles,
    });
    console.log("入口通过", host.id, profile, node.id);
  } finally {
    await app
      .evaluate(({ BrowserWindow }) =>
        BrowserWindow.getAllWindows()[0]?.close(),
      )
      .catch(() => {});
    await app.close();
    const after = snapshot(host);
    assert.ok(after.clean && after.trees === 1);
  }
}
fs.writeFileSync(
  path.join(folder, "shortcuts.json"),
  JSON.stringify(receipt, null, 2) + "\n",
);
