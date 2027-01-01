import { _electron as electron } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { hosts, sleep } from "./session.mjs";
const folder = path.resolve("reports/studio-2026-12-27");
const receipt = [];
for (const [index, host] of hosts.entries()) {
  const name = host.id.replaceAll(" ", "-");
  const profile = "studio" + index;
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
      const v = s.versions.findLast((row) => row.engine === "theme");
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
    assert.equal(node?.engine, "theme");
    assert.equal(node?.available, true);
    const linked = fs
      .readdirSync(folder)
      .filter((k) => fs.existsSync(path.join(folder, k, "report.json")))
      .map((k) =>
        JSON.parse(fs.readFileSync(path.join(folder, k, "report.json"))),
      )
      .find((r) => r.theme === node.id && r.transaction && r.ok);
    assert.ok(linked);
    await page.locator(".studio-open").click();
    await page
      .locator(".studio-nav")
      .getByRole("button", { name: "逐帧" })
      .click();
    await page
      .getByRole("img", { name: "指针移动轨迹" })
      .waitFor({ timeout: 19000 });
    await page.locator(".sidebar .tree-link").click();
    await page.locator('[data-version="' + node.id + '"]').click();
    await page.getByRole("button", { name: "打开此版" }).waitFor();
    receipt.push({
      project: host.id,
      profile,
      script: name + ".command",

      ...node,
      transaction: linked.transaction,
    });
    console.log("入口通过", host.id, profile, node.id);
  } finally {
    await app
      .evaluate(({ BrowserWindow }) =>
        BrowserWindow.getAllWindows()[0]?.close(),
      )
      .catch(() => {});
    await app.close();
  }
}
fs.writeFileSync(
  path.join(folder, "shortcuts.json"),
  JSON.stringify(receipt, null, 2) + "\n",
);
