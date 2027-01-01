import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { chromium } from "@playwright/test";
const [home, key, range, namespace] = process.argv.slice(2);
if (!home || !key) throw Error("Provide the source workspace and a system key.");
const project = process.cwd();
const version = namespace || "run";
const output = path.join(home, "history", key, version);
const pictures = path.join(output, "captures");
fs.mkdirSync(pictures, { recursive: true });
const base = process.env.UI_LAB_BASE || "http://127.0.0.1:5896";
const input = JSON.parse(fs.readFileSync(path.join(home, "candidates", key + ".json"), "utf8"));
const labels = range && range !== "all" ? new Set(fs.readFileSync(range, "utf8").split(/\r?\n/)) : null;
const queue = input.selection.filter((item) => !labels || labels.has(item.manifest.id));
if (!queue.length) throw Error("No matching components");
const hash = (content) => createHash("sha256").update(content).digest("hex");
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
const modes = [
  ["card", 420, 300, "?preview=card"],
  ["embed", 800, 520, "?embed=1"],
  ["narrow", 320, 568, ""],
];
const selected = modes.filter(
  (mode) => !process.env.MODES || process.env.MODES.split(",").includes(mode[0]),
);
const contexts = await Promise.all(
  selected.map(([mode, width, height]) =>
    browser.newContext({
      viewport: { width, height },
      hasTouch: mode === "narrow",
      reducedMotion: mode === "narrow" ? "reduce" : "no-preference",
    }),
  ),
);
const outputFile = path.join(output, "results.ndjson");
fs.writeFileSync(outputFile, "");
const concurrency = Math.max(1, Math.min(10, Number(process.env.JOBS || 4)));
const total = queue.length;
let completed = 0,
  failures = 0;
const began = Date.now();

async function inspect(page) {
  return page.evaluate(async () => {
    const target = document.getElementById("specimen");
    if (!target) return { issues: ["missing specimen"] };
    await document.fonts.ready;
    const all = [];
    function collect(root) {
      for (const element of root.querySelectorAll("*")) {
        all.push(element);
        if (element.shadowRoot) collect(element.shadowRoot);
      }
    }
    collect(target);
    const images = all.filter(
      (node) => node instanceof HTMLImageElement && (node.currentSrc || node.getAttribute("src")),
    );
    const unavailable = await Promise.all(
      images.map(async (image) => {
        try {
          await image.decode();
          return image.naturalWidth > 0 ? null : image.currentSrc;
        } catch {
          return image.currentSrc || "missing image";
        }
      }),
    );
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const stage = document.getElementById("system-stage");
    const issues = [];
    const unregistered = [...new Set(Array.from(target.querySelectorAll("*"))
      .map(element=>element.localName)
      .filter(name=>/^(?:ui5|wa|sl|md|sp|cds|calcite)-/.test(name)&&!customElements.get(name)))];
    if(unregistered.length)issues.push("undefined custom elements: "+unregistered.join(", "));
    if (
      document.documentElement.scrollWidth > innerWidth + 1 ||
      document.documentElement.scrollHeight > innerHeight + 1
    )
      issues.push("document overflow");
    if (unavailable.some(Boolean)) issues.push("undecodable image");
    const visible = [];
    const viewport = (node) => {
      const bounds = node.getBoundingClientRect();
      return (
        bounds.width > 2 &&
        bounds.height > 2 &&
        bounds.bottom > 0 &&
        bounds.right > 0 &&
        bounds.top < innerHeight &&
        bounds.left < innerWidth
      );
    };
    for (const node of all) {
      if (["SCRIPT", "STYLE", "LINK", "TEMPLATE", "BR"].includes(node.tagName) || !viewport(node))
        continue;
      const css = getComputedStyle(node);
      if (
        css.display === "none" ||
        css.visibility === "hidden" ||
        css.opacity === "0" ||
        node.closest("[hidden]")
      )
        continue;
      visible.push(node);
    }
    const controls = visible.filter((element) =>
      element.matches(
        "button,input,select,textarea,a[href],summary,details,[contenteditable=true],[role=button],[role=option],[role=switch],[role=tab],[role=menuitem],[role=combobox],[role=slider],[role=checkbox],[role=treeitem],[tabindex='0']",
      ),
    );
    const text = visible
      .filter((node) =>
        Array.from(node.childNodes).some(
          (child) => child.nodeType === Node.TEXT_NODE && child.textContent.trim(),
        ),
      )
      .map((node) => node.textContent.trim())
      .join(" ")
      .replace(/\s+/g, " ")
      .slice(0, 280);
    const shapes = visible.filter((node) =>
      node.matches("svg,canvas,img,progress,meter,video,hr,[role=progressbar]"),
    );
    if(document.documentElement.dataset.system==="antv"){
      const canvas=shapes.find(node=>node instanceof HTMLCanvasElement);
      if(!canvas)issues.push("chart canvas missing");
      else{
        const frame=canvas.getContext("2d")?.getImageData(0,0,canvas.width,canvas.height);
        let ink=0;
        if(frame)for(let i=0;i<frame.data.length;i+=4){
          const [r,g,b,a]=[frame.data[i],frame.data[i+1],frame.data[i+2],frame.data[i+3]];
          if(a>20 && Math.min(r,g,b)<225)ink++;
        }
        if(!frame || ink<Math.max(150,frame.width*frame.height*0.001))issues.push("chart canvas lacks visible marks");
      }
    }
    if(document.documentElement.dataset.system==="carboncharts" &&
      !target.querySelector("svg .chart-wrapper,svg path[d],svg rect[height],svg circle[r]"))issues.push("chart geometry missing");
    const semantic = visible
      .filter(
        (node) =>
          node.shadowRoot ||
          node.matches(
            "button,input,select,textarea,a,summary,ul,li,table,td,th,tr,svg,img,h1,h2,h3,h4,dialog,article,nav,[role]",
          ),
      )
      .map((node) => {
        const rect = node.getBoundingClientRect();
        return [
          node.localName,
          node.getAttribute("role") || "",
          Math.round(rect.x),
          Math.round(rect.y),
          Math.round(rect.width),
          Math.round(rect.height),
        ];
      });
    if (!visible.length) issues.push("nothing visible");
    if (visible.some(element=>element.matches("sl-icon,wa-icon")&&element.hasAttribute("name")&&!element.shadowRoot?.querySelector("svg,img")))issues.push("missing icon artwork");
    if (
      !controls.length &&
      !text &&
      !shapes.length &&
      !visible.some(
        (node) =>
          node.shadowRoot ||
          (getComputedStyle(node).backgroundImage.includes("gradient") &&
            node.getBoundingClientRect().width * node.getBoundingClientRect().height > 1800),
      )
    )
      issues.push("no readable presentation");
    const box = target.getBoundingClientRect();
    return {
      issues,
      text,
      controls: controls.length,
      shapes: shapes.length,
      images: images.length,
      semantic: semantic.slice(0, 130),
      elements: visible.length,
      bounds: [
        Math.round(box.width),
        Math.round(box.height),
        stage.scrollWidth - stage.clientWidth,
        stage.scrollHeight - stage.clientHeight,
      ],
      tags: [
        ...new Set(visible.filter((el) => el.localName.includes("-")).map((node) => node.localName)),
      ].slice(0, 12),
    };
  });
}

async function interact(page, id) {
  if(id.includes("/ds-antv-")||id.includes("/ds-carboncharts-")){
    const frame=await page.locator("#container canvas, #container svg").first().boundingBox({timeout:900});
    if(!frame)return {method:"inconclusive",reason:"Missing chart area"};
    for(const [x,y]of [[.5,.5],[.35,.71],[.65,.39],[.15,.75],[.82,.66]]){
      await page.mouse.move(frame.x+frame.width*x,frame.y+frame.height*y);
      await page.waitForTimeout(70);
      const hint=await page.locator(".g2-tooltip,.cds--cc--tooltip,.chart-tooltip,[role=tooltip]").evaluateAll(nodes=>nodes.filter(node=>{
        const css=getComputedStyle(node);
        return css.display!=="none"&&css.visibility!=="hidden"&&css.opacity!=="0"&&node.getBoundingClientRect().width>0;
      }).map(node=>node.textContent.trim()).filter(Boolean).join(" "));
      if(hint)return {method:"pointer hover",control:"chart",changed:true,state:hash(hint)};
    }
    return {method:"pointer hover",control:"chart",changed:false};
  }
  const candidates = page.locator(
    "button:visible:not([disabled]),input:visible:not([disabled]),[role=button]:visible,[role=tab]:visible,[role=switch]:visible,[role=slider]:visible,[role=checkbox]:visible,select:visible,textarea:visible,[role=treeitem]:visible",
  );
  const choice = await candidates.evaluateAll((nodes) => {
    const safe = [];
    for (const [index, node] of nodes.entries()) {
      const rect = node.getBoundingClientRect();
      if (
        rect.width < 5 ||
        rect.height < 5 ||
        rect.x < 0 ||
        rect.y < 0 ||
        rect.right > innerWidth ||
        rect.bottom > innerHeight
      )
        continue;
      const role = node.getAttribute("role") || node.localName;
      const type = node.getAttribute("type") || "";
      const text = (node.ariaLabel || node.innerText || node.title || "").trim().slice(0, 45);
      if (
        node.matches(":disabled,[aria-disabled=true]") ||
        node.closest("a[href],form") ||
        /submit|file|image|reset|password/i.test(type) ||
        /delete|save|send|upload|download|remove|purchase|sign (in|up)|authorize|record|camera|share|submit|copy|login|pay|print|leave|snapshot|clipboard|notification permission/i.test(
          text,
        )
      )
        continue;
      let rank =
        node.hasAttribute("aria-expanded") ||
        node.getAttribute("aria-haspopup") ||
        node.getAttribute("aria-selected") === "false" ||
        ["checkbox", "radio", "range"].includes(type)
          ? 0
          : ["switch", "checkbox", "slider", "treeitem"].includes(role)
            ? 1
            : 3;
      safe.push({ index, role, type, text, rank });
    }
    return safe.sort((first, second) => first.rank - second.rank)[0] || null;
  });
  if (!choice) return { method: "display" };
  const control = candidates.nth(choice.index);
  const state = () =>
    page.evaluate(() => {
      const elements = [];
      const scan = (root) => {
        for (const el of root.querySelectorAll(
          "button,input,textarea,select,details,[role],[aria-expanded],[data-state],dialog,*:defined",
        )) {
          if (el.shadowRoot) scan(el.shadowRoot);
          if (
            el.hasAttribute("role") ||
            el.hasAttribute("aria-expanded") ||
            el.matches("button,input,textarea,select,details,dialog") ||
            el.localName.includes("-")
          )
            elements.push([
              el.localName,
              el.getAttribute("aria-expanded"),
              el.getAttribute("aria-selected"),
              el.getAttribute("aria-checked"),
              el.getAttribute("aria-pressed"),
              el.getAttribute("data-state"),
              el.checked,
              el.open,
              el.value,
              el.selectedIndex,
            ]);
        }
      };
      scan(document.body);
      return JSON.stringify([document.body.innerText.slice(0, 800), elements.slice(0, 180)]).slice(
        0,
        5500,
      );
    });
  const before = await state();
  let method = "pointer";
  if (choice.role === "input" && !choice.type.match(/checkbox|radio|range|button|color|number/)) {
    await control.focus({ timeout: 1000 });
    await page.keyboard.press("ArrowDown");
    method = "focus + ArrowDown";
  } else if (
    ["slider", "select"].includes(choice.role) ||
    choice.type === "range" ||
    choice.type === "number"
  ) {
    await control.focus({ timeout: 1000 });
    await page.keyboard.press("ArrowRight");
    method = "ArrowRight";
  } else {
    await control.click({ timeout: 1150 });
  }
  await page.waitForTimeout(65);
  const after = await state();
  const updated = before !== after;
  let opened;
  if (process.env.CAPTURE_ACTION === "1") {
    await page.waitForTimeout(400);
    const bytes = await page.screenshot({
      type: "jpeg",
      quality: 80,
      path: path.join(pictures, "opened-" + id.split("/")[1] + ".jpg"),
      timeout: 6500,
    });
    opened = hash(bytes);
  }
  await page.keyboard.press("Escape").catch(() => {});
  return {
    method,
    control: choice.role,
    label: choice.text,
    changed: updated,
    opened,
    state: updated ? hash(after) : null,
  };
}
async function readPage(page, item, mode, query) {
  const errors = [];
  const attached = [];
  const attach = (name, fn) => {
    attached.push([name, fn]);
    page.on(name, fn);
  };
  const issue = (message) => {
    if (errors.length < 9) errors.push(String(message).slice(0, 240));
  };
  attach("pageerror", (error) => issue(error.message));
  attach("console", (message) => {
    if (message.type() === "error") issue(message.text());
  });
  attach("request", (request) => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(base).origin)
      issue("remote " + request.url());
  });
  attach("requestfailed", (request) =>
    issue("failed " + request.url() + " " + request.failure()?.errorText),
  );
  attach("response", (response) => {
    if (response.status() >= 400) issue("http " + response.status() + " " + response.url());
  });
  attach("dialog", async (dialog) => {
    issue("unexpected " + dialog.type());
    await dialog.dismiss();
  });
  const id = item.manifest.id;
  const url = base + "/components/" + id + "/demo.html" + query;
  let result = {};
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 36000 });
    await page.locator('html[data-mounted="true"]').waitFor({ state: "attached", timeout: 7500 });
    await page.waitForTimeout(Number(process.env.STABLE_MS || 105));
    result = await Promise.race([
      inspect(page),
      new Promise((_, reject) => setTimeout(() => reject(Error("inspection timeout")), 10000).unref()),
    ]);
    errors.push(...result.issues);
    delete result.issues;
    result.structure = hash(JSON.stringify(result.semantic));
    delete result.semantic;
    if (mode === "card" || process.env.CAPTURE_ALL === "1") {
      const shot = await page.screenshot({
        type: "jpeg",
        quality: 80,
        path: path.join(pictures, mode + "-" + id.split("/")[1] + ".jpg"),
        timeout: 9500,
      });
      result.visual = hash(shot);
      if (shot.length < 1160) issue("near-blank capture");
    }
    if (mode === "embed" && process.env.ACTIONS !== "0") {
      try {
        result.action = await interact(page, id);
      } catch (error) {
        result.action = { method: "inconclusive", reason: error.message.slice(0, 130) };
      }
    }
  } catch (error) {
    issue(error.message);
  } finally {
    for (const [event, listener] of attached) page.off(event, listener);
  }
  return { ...result, errors: [...new Set(errors)] };
}
async function run() {
  const tabs = await Promise.all(contexts.map((context) => context.newPage()));
  try {
    while (queue.length) {
      const item = queue.shift();
      const modes = {};
      for (const [position, [mode, , , query]] of selected.entries()) {
        const page = tabs[position];
        modes[mode] = await readPage(page, item, mode, query);
      }
      const record = { id: item.manifest.id, modes };
      const problems = Object.values(modes).flatMap((value) => value.errors);
      record.pass = problems.length === 0;
      if (problems.length) failures++;
      completed++;
      fs.appendFileSync(outputFile, JSON.stringify(record) + "\n");
      if (completed % 20 === 0 || completed === total || completed < 4)
        console.log(
          key,
          completed + "/" + total,
          " · issues",
          failures,
          " · " + Math.round((Date.now() - began) / 1000) + "s",
          problems[0]?.slice(0, 91) || "",
        );
    }
  } finally {
    await Promise.all(tabs.map((page) => page.close().catch(() => {})));
  }
}
try {
  await Promise.all(Array.from({ length: Math.min(concurrency, total) }, run));
  console.log(key, total - failures, "passed", failures, "need attention");
  if(completed!==total)throw Error("Incomplete browser run");
  if (failures) process.exitCode = 1;
} finally {
  await Promise.all(contexts.map(context=>context.close()));
  await browser.close();
}
