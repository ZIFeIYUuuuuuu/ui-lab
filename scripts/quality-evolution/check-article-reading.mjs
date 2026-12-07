import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium } from "@playwright/test";

const base = process.argv[2] || "http://127.0.0.1:5193/";
const index = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
const output = "reports/quality-evolution/evidence/reading";
fs.mkdirSync(output, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true });
const queue = [...index];
const results = [];
async function replay() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 850 } });
  for (let unit; (unit = queue.shift()); ) {
    try {
      await page.goto(new URL("#/knowledge/" + unit.id, base).href);
      const article = page.locator(".reading-grid article");
      await article.waitFor({timeout: 12000});
      const headings = await article.locator("h2").allTextContents();
      assert(headings.length >= 3, "文章目录缺少实际章节");
      const firstParagraph = await article.locator("p").first().innerText();
      const spec = JSON.parse(fs.readFileSync(unit.manifestPath));
      const ids = Object.keys(spec).filter(key=>key.endsWith("Examples")).flatMap(key=>spec[key].map(e=>e.id));
      for (const id of ids) assert((await article.innerText()).includes(id), id);
      const example = article.locator("a[href$='/examples/recommended/index.html']").first();
      assert(await example.count(), "缺少推荐链接");
      if (["principle/book-line-length","interaction/map-wxad-likes-3","quality-rule/book-theme-contrast","recipe/book-table-hierarchy"].includes(unit.id)) {
        await article.locator("h2").first().scrollIntoViewIfNeeded();
        await page.screenshot({path: output+"/"+unit.id.replace("/","--")+".png"});
        const section = await article.locator("h2").nth(1).getAttribute("id");
        const toc = page.locator(".desktop-contents a, .desktop-contents button").filter({hasText: headings[1]}).first();
        if (await toc.count()) {
          await toc.click();
          const focused = await page.evaluate(()=>document.activeElement?.id);
          assert.equal(focused,section);
        }
      }
      results.push({id:unit.id,status:"PASS",headings,firstParagraph});
    } catch (error) {
      results.push({id:unit.id,status:"FAIL",message:error.message});
    }
  }
  await page.close();
}
try {
  await Promise.all(Array.from({length:4},replay));
} finally {
  const failures=results.filter(row=>row.status!=="PASS");
  fs.writeFileSync(output+"/results.json",JSON.stringify({base,browser:browser.version(),results,failures}, null, 2)+"\n");
  await browser.close();
  if(failures.length>0)process.exitCode=1;
}
