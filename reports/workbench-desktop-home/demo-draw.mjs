import { chromium, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
const dir = path.dirname(new URL(import.meta.url).pathname),
  b = await chromium.launch({ channel: "chrome" }),
  c = await b.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir, size: { width: 1440, height: 900 } },
  }),
  p = await c.newPage();
p.setDefaultTimeout(18000);
try {
  await p.goto(
    (process.env.STUDIO_URL || "http://127.0.0.1:5783") + "/workbench/#demo",
  );
  await p.locator("#next").waitFor();
  const studio = p.frameLocator("#demo-frame"),
    host = studio.frameLocator("iframe").first();
  await host.locator('[data-studio-id="portrait-caption-motion"]').click();
  await studio.getByRole("button", { name: "抽卡", exact: true }).click();
  const gen = studio.getByRole("button", { name: "抽一个版本", exact: true });
  await gen.waitFor();
  await p.screenshot({ path: dir + "/component-selection.png" });
  const drawn = p.waitForResponse(
    (r) =>
      r.request().method() === "POST" && r.url().endsWith("/api/studio/draw"),
  );
  await gen.click();
  const resp = await drawn;
  const answer = await resp.json();
  if (!resp.ok()) throw Error(JSON.stringify(answer));
  await expect(p.locator("#version")).toHaveText("版本 " + answer.id);
  await p.screenshot({ path: dir + "/drawn.png" });
  await p.locator("#previous").click();
  await p.waitForTimeout(400);
  await p.locator("#next").click();
  await expect(p.locator("#version")).toHaveText("版本 " + answer.id);
  await host.locator('[data-studio-id="portrait-caption-motion"]').waitFor();
  fs.writeFileSync(
    dir + "/draw.json",
    JSON.stringify(
      {
        response: answer,
        request: resp.request().postDataJSON(),
        page: await p.locator("#open-demo").getAttribute("href"),
      },
      null,
      2,
    ),
  );
  console.log(answer);
} finally {
  const file = await p.video().path();
  await c.close();
  fs.renameSync(file, dir + "/demo-draw.webm");
  await b.close();
}
