import fs from "node:fs";
import path from "node:path";
import { chromium, expect } from "@playwright/test";
const steps = JSON.parse(
  fs.readFileSync(process.env.JOURNEYS_FILE || new URL("./component-journeys.json", import.meta.url)),
);
const probes = JSON.parse(fs.readFileSync(process.env.PROBES_FILE || new URL("./component-probes.json", import.meta.url)));
const all = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
const ids = process.env.NUMBERS?.split(",").map(Number);
if (ids && !process.env.REPORT)
  throw Error("Set REPORT for a partial run to preserve full evidence");
const paired = process.env.PAIR === "1";
const dest =
  process.env.REPORT ||
  "reports/component-interactions/" +
    (paired
      ? "comparison"
      : process.env.MOBILE === "1"
        ? "narrow"
        : "desktop") +
    "-journeys.json";
const previous =
  process.env.RETRY_FAILURES === "1" ? JSON.parse(fs.readFileSync(dest)) : [];
const passed = new Set(
  previous.filter((r) => r.pass).map((r) => r.id + "/" + r.variant),
);
const queue = all.flatMap((e, i) =>
  ids && !ids.includes(i + 1)
    ? []
    : ["recommended", "avoid"].map((variant) => ({ ...e, n: i + 1, variant })),
);
const jobs = queue.filter((r) => !passed.has(r.id + "/" + r.variant));
const base = process.env.QUALITY_URL || "http://127.0.0.1:5190";
const browser = await chromium.launch({ channel: "chrome" });
const results = previous.filter((r) => r.pass);
await Promise.all(
  Array.from({ length: Number(process.env.WORKERS || 3) }, async () => {
    const narrow = process.env.MOBILE === "1";
    const ctx = await browser.newContext({
      viewport: narrow
        ? { width: 390, height: 844 }
        : paired
          ? { width: 1560, height: 900 }
          : { width: 960, height: 760 },
      hasTouch: narrow,
    });
    const page = await ctx.newPage();
    const touch = narrow ? await ctx.newCDPSession(page) : null;
    page.setDefaultNavigationTimeout(20000);
    page.setDefaultTimeout(5000);
    let errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (let e; (e = jobs.shift());) {
      const commands = steps[e.rulePath.split("/").slice(1, 3).join("/")];
      const path = e.rulePath.replace(
        "rule.md",
        "examples/" + e.variant + "/index.html",
      );
      let current;
      errors = [];
      try {
        if (paired) {
          await page.goto("about:blank");
          await page.goto(base + "/#/knowledge/" + e.id, {
            waitUntil: "domcontentloaded",
          });
        } else {
          await page.goto(base + "/" + path, { waitUntil: "domcontentloaded" });
        }
        const side = e.variant === "recommended" ? 0 : 1;
        const panels = page.locator(
          "[data-demo-ready] .comparison-grid > section",
        );
        const stage = paired
          ? panels.nth(side)
          : page.locator("[data-demo-ready]").first();
        const sibling = panels.nth(1 - side);
        const siblingState = () =>
          sibling.evaluate((el) =>
            [
              ...el.querySelectorAll(
                "input,select,textarea,[aria-pressed],[aria-selected],[aria-checked],output",
              ),
            ].map((n) => [
              n.tagName,
              n.value,
              n.checked,
              n.getAttribute("aria-pressed"),
              n.getAttribute("aria-selected"),
              n.getAttribute("aria-checked"),
              n.tagName === "OUTPUT" ? n.textContent : null,
            ]),
          );
        const popup = page.locator("body > :not(#root):not(style):not(script)");
        const within = (fn) =>
          paired ? fn(stage).or(fn(popup)).first() : fn(page).first();
        await stage.waitFor({ timeout: 10000 });
        const probe = probes[e.n];
        const sample = async () => {
          const [selector, property] = probe;
          return stage
            .locator(selector)
            .evaluateAll(
              (nodes, property) =>
                nodes
                  .map((n) =>
                    property === "text"
                      ? n.textContent
                      : property === "value"
                        ? n.value
                        : property.startsWith("attribute:")
                          ? n.getAttribute(property.slice(10))
                          : property.startsWith("--")
                          ? getComputedStyle(n).getPropertyValue(property)
                          : getComputedStyle(n)[property],
                  )
                  .join("|"),
              property,
            );
        };
        const snapshot = () =>
          stage.evaluate((el) => ({
            text: el.innerText.trim().slice(-380),
            fields: [...el.querySelectorAll("input, select, textarea")]
              .slice(0, 10)
              .map((n) => ({
                value:
                  n.type === "file"
                    ? Array.from(n.files, (f) => f.name)
                    : n.value,
                ...(["checkbox", "radio"].includes(n.type)
                  ? { checked: n.checked }
                  : {}),
              })),
            focus:
              document.activeElement?.getAttribute("aria-label") ||
              document.activeElement?.tagName,
          }));
        const initial = await snapshot();
        const untouched = paired ? await siblingState() : undefined;
        const before = probe ? await sample() : null;
        const evidence = [];
        for (current of commands.split(";")) {
          const [op, ...args] = current.split(":");
          const arg = args.join(":");
          const match = (t) => new RegExp(t);
          const role = (r, t) =>
            within((root) => root.getByRole(r, { name: match(t) }));
          const css = (s) =>
            paired
              ? stage
                  .locator(s)
                  .or(popup.locator(s))
                  .or(popup.and(page.locator(s)))
                  .first()
              : page.locator(s).first();
          const exactText = (t) =>
            within((root) => root.getByText(t, { exact: true }));
          if (op === "b") await role("button", arg).click();
          if (op === "click") await css(arg).click();
          if (op === "h")
            (await exactText(arg).count())
              ? await exactText(arg).hover()
              : await role("button", arg).hover();
          if (op === "r") {
            const node = role(args[0], args.slice(1).join(":"));
            const label = await node.evaluate((n) =>
              n.tagName === "INPUT" && n.labels?.[0]
                ? n.labels[0].textContent
                : null,
            );
            if (label !== null) {
              const handle = await node.evaluateHandle((n) => n.labels[0]);
              await handle.asElement().click();
              await handle.dispose();
            } else await node.click();
          }
          if (op === "bcombo") await role("combobox", arg).click();
          if (op === "o") await role("option", arg).click();
          if (op === "x") await exactText(arg).click();
          if (op === "f") await css(args[0]).fill(args.slice(1).join(":"));
          if (op === "q") await expect(css(arg)).toBeVisible({ timeout: 2500 });
          if (op === "t") {
            await expect
              .poll(
                async () =>
                  stage
                    .or(popup)
                    .evaluateAll((ns) =>
                      ns.map((n) => n.innerText || "").join(" "),
                    ),
                { timeout: 3400 },
              )
              .toMatch(match(arg));
            evidence.push({ textMatched: arg });
          }
          if (op === "p") await css(args[0]).press(args[1]);
          if (op === "k") await page.keyboard.press(arg);
          if (op === "keyrole") await role(args[0], args[1]).press(args[2]);
          if (op === "c")
            await css(args[0]).selectOption({ index: Number(args[1]) });
          if (op === "file") await css("input[type=file]").setInputFiles(arg);
          if (op === "dl") {
            const [d] = await Promise.all([
              page.waitForEvent("download"),
              role("button", arg).click(),
            ]);
            const bytes = fs.statSync(await d.path()).size;
            evidence.push({ filename: d.suggestedFilename(), bytes });
            const content = fs.readFileSync(await d.path());
            if (d.suggestedFilename().endsWith(".png")) {
              expect(content.subarray(1, 4).toString()).toBe("PNG");
              evidence.push({
                width: content.readUInt32BE(16),
                height: content.readUInt32BE(20),
              });
            }
            if (d.suggestedFilename().endsWith(".css")) {
              const sheet = content.toString();
              const tokens = await stage
                .locator("article")
                .evaluate((node) =>
                  Object.fromEntries(
                    ["--surface", "--line", "--ink"].map((key) => [
                      key,
                      getComputedStyle(node).getPropertyValue(key).trim(),
                    ]),
                  ),
                );
              for (const [key, value] of Object.entries(tokens))
                expect(sheet).toContain(key + ": " + value);
              evidence.push({ tokens });
            }
            if (!bytes) throw Error("empty download");
          }
          if (op === "d") {
            await page.waitForTimeout(280);
            const el = css(args.slice(0, -2).join(":"));
            await el.scrollIntoViewIfNeeded();
            const box = await el.boundingBox();
            const x = box.x + box.width / 2,
              y = box.y + box.height / 2;
            const dx = Number(args.at(-2)),
              dy = Number(args.at(-1));
            evidence.push({
              pointer: touch ? "touch" : "mouse",
              from: [x, y],
              release: [x + dx, y + dy],
            });
            if (touch) {
              const dispatch = (type, points) =>
                touch.send("Input.dispatchTouchEvent", {
                  type,
                  touchPoints: points.map(([x, y]) => ({ x, y, id: 1 })),
                });
              await dispatch("touchStart", [[x, y]]);
              for (let i = 1; i <= 8; i++) {
                await dispatch("touchMove", [
                  [x + (dx * i) / 8, y + (dy * i) / 8],
                ]);
              }
              await dispatch("touchEnd", []);
              continue;
            }
            await page.mouse.move(x, y);
            await page.mouse.down();
            await page.mouse.move(
              x + Number(args.at(-2)),
              y + Number(args.at(-1)),
              { steps: 8 },
            );
            await page.mouse.up();
          }
        }
        if (probe)
          await expect.poll(sample, { timeout: 2400 }).not.toEqual(before);
        if (paired) await expect.poll(siblingState).toEqual(untouched);
        if (errors.length) throw Error(errors.join(" / "));
        results.push({
          n: e.n,
          id: e.id,
          variant: e.variant,
          path,
          commands,
          ...(paired
            ? { detail: "/#/knowledge/" + e.id, siblingState: untouched }
            : {}),
          initial,
          final: await snapshot(),
          evidence,
          ...(probe ? { before, after: await sample() } : {}),
          pass: true,
        });
      } catch (error) {
        results.push({
          n: e.n,
          id: e.id,
          variant: e.variant,
          path,
          commands,
          pass: false,
          step: current,
          note: String(error).slice(0, 1100),
          errors,
        });
      }
    }
    await ctx.close();
  }),
);
await browser.close();
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(
  dest,
  JSON.stringify(
    results.sort((a, b) => a.n - b.n),
    null,
    2,
  ),
);
console.log(
  results.length,
  results
    .filter((r) => !r.pass)
    .map((r) => r.n + " " + r.variant + " " + r.step)
    .join("\n"),
);

if (results.some((row) => !row.pass)) process.exitCode = 1;
