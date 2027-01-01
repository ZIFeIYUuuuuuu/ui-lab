import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {chromium,expect} from "@playwright/test";
import {designSystems,systemOf} from "../../components/_shared/design-systems.js";
const base=process.env.UI_LAB_BASE||"http://127.0.0.1:5896";
const read=file=>JSON.parse(readFileSync(file,"utf8"));
const registry=read("components/registry.json").items;
const items=registry.filter(systemOf).map(row=>read(row.manifest));
const ids=new Set(items.map(item=>item.id));
const links=new Set(items.map(item=>item.source.upstreamUrl));
assert.equal(ids.size,items.length);
assert.equal(links.size,items.length);
assert.equal(registry.length-584,items.length);
assert(registry.filter(systemOf).every(item=>item.featured));
const groups=Array.from(designSystems.values()).map(system=>({system,items:items.filter(row=>systemOf(row)===system)})).filter(group=>group.items.length);
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||"chrome"});
try{
 for(const width of [1280,390]){
  const page=await browser.newPage({viewport:{width,height:845}});
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("console",message=>{if(message.type()==="error")errors.push(message.text().slice(0,130))});
  page.on("request",request=>{if(/^https?:/.test(request.url())&&new URL(request.url()).origin!==new URL(base).origin)errors.push(request.url())});
  page.setDefaultTimeout(18000);
  await page.goto(base+"/components/?q="+encodeURIComponent(items[0].id));
  await page.locator(".systems-link").click();
  const cards=page.locator("#grid .card");
  await expect(cards).toHaveCount(ids.size);
  await expect(page.locator(".guide-links a")).toHaveCount(6);
  const rendered=await page.locator(".mini-stage").evaluateAll(nodes=>nodes.map(node=>node.dataset.url.slice(2).split("/demo.html")[0]));
  assert.deepEqual(new Set(rendered),ids);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  const test=groups.filter(group=>!process.argv[2]||process.argv.slice(2).includes(group.system.key));
  for(const {system,items:subset} of test){
   const chosen=subset.find(item=>item.source.type==="open-source")||subset[0];
   await page.locator('[data-lib="'+system.key+'"]').click();
   await expect(cards).toHaveCount(subset.length);
   await expect(page.locator(".guide-links a")).toHaveAttribute("href",system.url);
   await page.locator("#query").fill(chosen.id);
   await expect(cards.filter({hasText:chosen.zhName}).first()).toBeVisible();
   await page.reload();
   const card=page.locator('.mini-stage[data-title="'+chosen.zhName+'"]').first().locator("..");
   await card.scrollIntoViewIfNeeded();
   await card.getByLabel("放大体验与详情").click();
   await page.frameLocator("#stage iframe").locator("#root > *,#specimen > :not(script,style,template)").first().waitFor({state:"attached"});
   await page.locator("details summary").click();
   await expect(page.locator("#refs .study-evidence a")).toHaveAttribute("href",system.url);
   assert(await page.locator("#refs a").evaluateAll((links,url)=>links.some(link=>link.getAttribute("href")===url),chosen.source.upstreamUrl));
   await page.locator("#close").click();
   await page.locator("#query").fill("");
   await page.locator('[data-lib=""]').click();
   await expect(cards).toHaveCount(ids.size);
  }
  await page.locator(".discovery-link").click();
  await expect(cards).toHaveCount(registry.filter(row=>row.featured).length);
  await page.close();
  assert.deepEqual(errors,[]);
  console.log(width,test.length,"systems;",items.length,"new components; source links and filters passed.");
 }
}finally{await browser.close()}
