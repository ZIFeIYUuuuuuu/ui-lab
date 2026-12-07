import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { chromium, expect } from "@playwright/test";
import { runtime } from "../../../scripts/runtime.mjs";
const dir = fileURLToPath(new URL(".", import.meta.url)),
  cache = await fs.mkdtemp(path.resolve("node_modules/.cold-doc-")),
  port = 5946,
  base = "http://127.0.0.1:" + port,
  log = await fs.open(dir + "cold-server.log", "w");
const child = spawn(
  runtime,
  [
    "--input-type=module",
    "-e",
    'import {createServer} from "vite"; const server=await createServer({cacheDir:process.argv[1],server:{host:"127.0.0.1",port:5946,strictPort:true}});await server.listen();server.printUrls();process.on("SIGTERM",async()=>{await server.close();process.exit(0)});',
    cache,
  ],
  { stdio: ["ignore", log.fd, log.fd] },
);
const b = await chromium.launch({ channel: "chrome" }),
  ctx = await b.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir, size: { width: 1440, height: 900 } },
  }),
  p = await ctx.newPage(),
  f = p.frameLocator("iframe"),
  result = { coldDirIsolated: true };
let seen = 0;
p.on("framenavigated", (frame) => {
  if (frame === p.mainFrame()) seen++;
});
try {
  await expect
    .poll(
      async () => {
        try {
          return (await fetch(base + "/workbench/")).status;
        } catch {
          return 0;
        }
      },
      { timeout: 90000 },
    )
    .toBe(200);
  await p.goto(
    base + "/workbench/studio/?project=portrait&version=A&showTools=1",
  );
  const caption = f.locator("[data-studio-id=portrait-caption-motion]");
  await caption.click();
  const panel = p.locator(".panel");
  await panel
    .getByPlaceholder("例如，让图注更容易读")
    .fill("打开文档后保留这段草稿");
  const original = seen;
  const popup = ctx.waitForEvent("page");
  await caption.click({ modifiers: ["Alt"] });
  const doc = await popup;
  await doc.waitForURL("**/#/knowledge/**");
  await doc.locator("h1").waitFor();
  result.document = doc.url();
  await doc.goto(
    base +
      "/knowledge/patterns/floating-drawer/examples/recommended/index.html",
  );
  await doc.getByRole("button", { name: "打开项目设置" }).click();
  await expect(doc.getByRole("dialog")).toBeVisible();
  const popupVideo = doc.video();
  await doc.close();
  await fs.rename(await popupVideo.path(), dir + "cold-doc-popup.webm");
  await expect(panel.getByPlaceholder("例如，让图注更容易读")).toHaveValue(
    "打开文档后保留这段草稿",
  );
  expect(seen).toBe(original);
  result.reloads = seen - original;
  result.pass = true;
  await p.screenshot({ path: dir + "cold-doc.png" });
  console.log(result);
} finally {
  await fs.writeFile(dir + "cold-doc.json", JSON.stringify(result, null, 2));
  const v = p.video();
  await ctx.close();
  await fs.rename(await v.path(), dir + "cold-doc.webm");
  await b.close();
  child.kill("SIGTERM");
  const stop = setTimeout(() => child.kill("SIGKILL"), 4000);
  await new Promise((r) =>
    child.exitCode !== null ? r() : child.once("exit", r),
  );
  clearTimeout(stop);
  await log.close();
  await fs.rm(cache, { recursive: true });
}
