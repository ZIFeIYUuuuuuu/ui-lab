import fs from "node:fs";
import { createHash } from "node:crypto";
import { chromium } from "@playwright/test";
const origin = process.env.UI_LAB_BASE || "http://127.0.0.1:5896";
const ledger = JSON.parse(
  fs.readFileSync(process.argv[2] || "scripts/design-systems/verified/ariaapg.json", "utf8"),
);
const rows = ledger.report?.items || ledger.items;
const queue = rows.map((row) => row.id);
const hash = (data) => createHash("sha256").update(JSON.stringify(data)).digest("hex");
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
const results = [];
function sequence(name) {
  if (name === "table") return [];
  if (name === "breadcrumb") return ["Tab"];
  if (/^checkbox|^switch/.test(name)) return ["Space"];
  if (/^(?:slider-|quantity-spinbutton)/.test(name)) return ["ArrowUp", "ArrowDown"];
  if (name === "grid-combo") return ["a", "ArrowDown", "Escape"];
  if (/^combobox-/.test(name)) return ["ArrowDown", "ArrowDown", "Escape"];
  if (/^menu-button/.test(name)) return ["Enter", "ArrowDown", "Escape"];
  if (/^treeview/.test(name)) return ["ArrowRight", "ArrowDown"];
  if (/^tabs-|^menubar|^radio/.test(name))
    return name === "tabs-manual" ? ["ArrowRight", "Enter"] : ["ArrowRight"];
  if (/^listbox-/.test(name)) return ["ArrowDown", "ArrowDown"];
  if (/^(?:data|layout)-grids/.test(name))
    return name === "data-grids-3" ? ["Enter", "Tab", "ArrowRight"] : ["ArrowRight", "ArrowDown"];
  return ["Enter"];
}
async function capture(page) {
  const result = await page.locator("#specimen").evaluate((root) => {
    const descendants = [...root.querySelectorAll("*")];
    const focus = document.activeElement;
    const state = descendants.flatMap((node) => {
      const attrs = node
        .getAttributeNames()
        .filter((name) =>
          /^aria-(?:selected|expanded|checked|sort|pressed|valuenow|activedescendant|hidden)$/.test(
            name,
          ),
        );
      const pair = attrs.map((name) => [name, node.getAttribute(name)]);
      if (node.matches("input,textarea,select"))
        pair.push(["value", node.value], ["checked", node.checked]);
      return pair.length ? [[descendants.indexOf(node), pair]] : [];
    });
    return {
      focus: descendants.indexOf(focus),
      role: focus.getAttribute("role") || focus.localName,
      states: state,
      text: root.innerText,
    };
  });
  return { focus: result.focus, role: result.role, state: hash([result.states, result.text]) };
}
async function worker() {
  const page = await browser.newPage({ viewport: { width: 800, height: 520 }, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text().slice(0, 110));
  });
  page.on("request", (request) => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(origin).origin)
      errors.push("Unexpected network request");
  });
  page.on("requestfailed", (request) => errors.push("Failed request " + request.url()));
  while (queue.length) {
    errors.length = 0;
    const id = queue.shift(),
      name = id.split("ds-ariaapg-")[1];
    const steps = sequence(name);
    const record = { id, keys: steps, focus: [], changes: [], errors: [] };
    try {
      await page.goto(origin + "/components/" + id + "/demo.html?mode=embed", {
        waitUntil: "load",
        timeout: 20000,
      });
      await page.locator("html[data-mounted=true]").waitFor({ state: "attached", timeout: 4500 });
      if (!steps.length) {
        const table = page.locator("#specimen [role=table]");
        if (!(await table.count()) || !(await table.locator("[role=row]").count()))
          errors.push("No semantic table rows");
      } else {
        await page.keyboard.press("Tab");
        await page.waitForTimeout(55);
        let last = await capture(page);
        if (last.focus < 0) errors.push("No component focus after Tab");
        record.focus.push(last.role + "#" + last.focus);
        for (const key of steps) {
          await page.keyboard.press(key);
          await page.waitForTimeout(90);
          const current = await capture(page);
          const response =
            current.state !== last.state ? "value" : current.focus !== last.focus ? "focus" : "none";
          record.changes.push(response);
          record.focus.push(current.role + "#" + current.focus);
          last = current;
        }
        if (record.changes.every((change) => change === "none"))
          errors.push("No observed keyboard response");
        if (last.focus < 0) errors.push("Focus left component");
      }
    } catch (error) {
      errors.push(error.message.slice(0, 220));
    }
    record.errors = [...errors];
    results.push(record);
    if (errors.length) console.log(JSON.stringify(record));
  }
  await page.close();
}
try {
  await Promise.all(Array.from({ length: 4 }, worker));
} finally {
  await browser.close();
}
results.sort((a, b) => a.id.localeCompare(b.id));
const failures = results.filter((entry) => entry.errors.length);
console.log(
  "APG",
  results.length,
  "checked",
  results.filter((x) => x.keys.length && x.changes.some((c) => c !== "none")).length,
  "keyboard changes",
  failures.length,
  "failures",
);
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(results, null, 2) + "\n");
if (failures.length || results.length !== rows.length) process.exitCode = 1;
