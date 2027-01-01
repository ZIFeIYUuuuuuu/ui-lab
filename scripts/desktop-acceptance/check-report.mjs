import { chromium } from "@playwright/test";
import { fileURLToPath, pathToFileURL } from "node:url";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { evidence } from "./session.mjs";
import { write } from "./receipts.mjs";

const links = new Set(),
  errors = [],
  modes = [],
  videos = [];
const b = await chromium.launch({ channel: "chrome", headless: true });
const p = await b.newPage({ viewport: { width: 1440, height: 940 } });
p.on("pageerror", (e) => errors.push(e.name + " " + e.message.slice(0, 120)));
p.on("request", (request) => {
  if (!request.url().startsWith("file:")) errors.push("non-local URL");
});
p.setDefaultTimeout(10000);
async function inspect() {
  const result = await p.evaluate(async () => {
    await Promise.all([...document.images].map((image) => image.decode()));
    return {
      links: [...document.querySelectorAll("a[href]")].map((a) => a.href),
      width: innerWidth,
      overflow: document.documentElement.scrollWidth - innerWidth,
      loaded: [...document.images].every(
        (image) => image.complete && image.naturalWidth > 0,
      ),
      active: document.querySelector("#variants [aria-pressed=true]")
        ?.innerText,
      src: document.querySelector("#shot img")?.src,
    };
  });
  assert.ok(result.loaded);
  assert.equal(result.overflow, 0);
  for (const link of result.links) {
    const url = new URL(link);
    assert.equal(url.protocol, "file:");
    const local = fileURLToPath(url);
    assert.ok(fs.existsSync(local), local);
    if (url.hash) assert.ok(await p.locator(url.hash).count());
    links.add(path.relative(evidence, local));
  }
  return result;
}
try {
  await p.goto(pathToFileURL(evidence + "/index.html").href);
  await inspect();
  await p.screenshot({ path: evidence + "/review.png" });
  for (const [i, id] of ["moyag", "fieldnotes"].entries()) {
    await p.setViewportSize(
      i ? { width: 1280, height: 800 } : { width: 1440, height: 940 },
    );
    await p.locator("#" + id).click();
    for (const [index, key] of ["A", "B", "C"].entries()) {
      for (const mode of ["no-preference", "reduce"]) {
        await p.locator("#variants button").nth(index).click();
        await p.locator('[data-mode="' + mode + '"]').click();
        await p.getByRole("button", { name: "松手后", exact: true }).click();
        const shot = await inspect();
        assert.ok(
          shot.src.includes("/" + key + "/after-drop-" + mode + ".png"),
        );
        await p.getByRole("button", { name: "原生预检", exact: true }).click();
        const preflight = await inspect();
        assert.ok(
          preflight.src.includes(
            "/" + key + "/preflight/1440-" + mode + ".png",
          ),
        );
        modes.push({ id, key, mode });
      }
    }
    for (const name of ["并排", "拦截", "写回", "回滚", "Diff", "实录"]) {
      await p.getByRole("button", { name, exact: true }).click();
      await inspect();
      if (name === "Diff")
        assert.equal(
          await p
            .locator("pre")
            .evaluate(
              (pre) => pre.textContent.split("diff --git a/").length - 1,
            ),
          2,
        );
      if (name === "实录") {
        await p.waitForFunction(
          () => document.querySelector("video")?.readyState >= 1,
        );
        const seconds = await p.locator("video").evaluate(async (el) => {
          el.muted = true;
          await el.play();
          return el.duration;
        });
        await p.waitForFunction(
          () => document.querySelector("video").currentTime > 0,
        );
        videos.push({ id, seconds });
      }
    }
  }
  assert.equal(await p.locator(".action").count(), 17);
  await p.locator("#actions").scrollIntoViewIfNeeded();
  await p.screenshot({
    path: "workbench/.local/desktop-development/report-actions.png",
  });
} finally {
  await b.close();
}
for (const file of [
  "验收.md",
  "phase1/阶段一.md",
  "phase2/阶段二.md",
  "phase3/阶段三.md",
  "../../docs/desktop-architecture.md",
  "../../desktop/README.md",
]) {
  const full = path.resolve(evidence, file);
  for (const [, name] of fs
    .readFileSync(full, "utf8")
    .matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    if (name.startsWith("http")) continue;
    const target = path.resolve(
      path.dirname(full),
      decodeURIComponent(name.split("#")[0]),
    );
    assert.ok(fs.existsSync(target), "broken link " + name);
    links.add(path.relative(evidence, target));
  }
}
assert.deepEqual(errors, []);
write(evidence, "viewer-check.json", {
  views: modes,
  videos,
  errors,
  localLinks: [...links].sort(),
});
console.log(
  "Report verified",
  modes.length,
  "card/motion combinations,",
  videos.length,
  "video playbacks,",
  links.size,
  "links, no errors",
);
