import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const base = process.argv[2] || "http://127.0.0.1:5219";
const dest = process.argv[3];
if (!dest) throw new Error("Supply the directory for the 156 captured images.");
fs.mkdirSync(dest,{recursive:true});
const index = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
const jobs = index.map((unit, i) => ({unit,number:i+1}));
const browser = await chromium.launch({channel:"chrome"});
const captured = [];
try {
  await Promise.all(Array.from({length:3},async () => {
    const context = await browser.newContext({viewport:{width:960,height:800}, reducedMotion:"reduce"});
    const page = await context.newPage();
    for (let job; (job=jobs.shift());) {
      const manifest = JSON.parse(fs.readFileSync(job.unit.manifestPath));
      const route = manifest.recommendedExamples[0].path;
      const response = await page.goto(new URL(route,base).href);
      if (!response.ok()) throw new Error(route);
      const demo = page.locator("[data-demo-ready]");
      await demo.waitFor();
      await page.evaluate(() => document.fonts.ready);
      await demo.evaluate(el => Promise.all([...el.querySelectorAll("img")].map(img=>img.decode().catch(()=>null))));
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const filename = String(job.number).padStart(3,"0") + ".png";
      await demo.screenshot({path:path.join(dest,filename),animations:"disabled",timeout:15000});
      captured.push({number:job.number,id:job.unit.id,route,filename});
    }
    await context.close();
  }));
  fs.writeFileSync(path.join(dest,"capture.json"),JSON.stringify({browser:browser.version(),source:base, captures:captured.sort((a,b)=>a.number-b.number)},null,2));
} finally { await browser.close(); }
