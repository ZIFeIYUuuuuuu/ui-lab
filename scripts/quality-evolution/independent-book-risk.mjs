import { chromium } from "@playwright/test";
import fs from "node:fs/promises";

const base = process.env.QUALITY_URL || "http://127.0.0.1:5205";
const folder = "reports/quality-evolution/evidence/independent/book-risk-candidate-4";
await fs.mkdir(folder, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({viewport:{width:1280,height:900},recordVideo:{dir:folder}});
const page = await context.newPage();
const runtime = [];
const errors = [];
page.on("pageerror", e => errors.push(e.message));
async function scenario(id, run) {
  try { runtime.push({id, ...(await run())}); }
  catch (e) { runtime.push({id, error: String(e)}); }
}
try {
  await scenario("quality-rule/book-media-crop", async () => {
    const route="/knowledge/quality-rules/book-media-crop/examples/comparison/index.html";
    await page.goto(base+route);
    const results=[];
    await page.locator(".fn-lab").first().waitFor();
    for (const side of await page.locator(".fn-lab").all()) {
      await side.getByRole("combobox",{name:"裁切比例"}).selectOption("1 / 1");
      await side.locator("img").evaluate(img=>img.decode());
      await side.getByRole("slider",{name:"垂直焦点"}).press("End");
      await side.getByRole("button",{name:"采样文字底纹"}).click();
      results.push(await side.evaluate(section=>{
        const img=section.querySelector("img"),cap=section.querySelector("figcaption");
        const a=img.getBoundingClientRect(),b=cap.getBoundingClientRect();
        return {imgWidth:a.width,imgHeight:a.height,imgBottom:a.bottom,captionHeight:b.height,captionBottom:b.bottom,unsampledGap:b.bottom-a.bottom,output:section.querySelector("output").innerText};
      }));
    }
    await page.screenshot({path:folder+"/media-square.png",fullPage:true});
    return {route,results};
  });
  await scenario("recipe/book-drawer-layering", async () => {
    const results=[];
    await page.setViewportSize({width:390,height:844});
    for (const [path, variant] of [["recipes/book-drawer-layering","recommended"],["recipes/book-drawer-layering","avoid"],["patterns/floating-drawer","recommended"]]) {
      const route="/knowledge/"+path+"/examples/"+variant+"/index.html";
      await page.goto(base+route);
      await page.getByRole("button",{name:"打开项目设置"}).click();
      const dialog=page.getByRole("dialog");
      const title=await dialog.getByRole("heading").innerText();
      const canScroll=await dialog.locator(".drawer-body").evaluate(el=>el.scrollHeight>el.clientHeight);
      await dialog.locator(".drawer-body").hover();
      await page.mouse.wheel(0,420);
      await page.waitForTimeout(160);
      const scrolled=await dialog.locator(".drawer-body").evaluate(el=>el.scrollTop);
      const fixed=await dialog.locator("footer").isVisible();
      const classes=await dialog.getAttribute("class");
      const surface=await dialog.evaluate(el=>[getComputedStyle(el).backgroundColor,getComputedStyle(el).boxShadow]);
      await page.screenshot({path:folder+"/"+path.replace("/","-")+"-"+variant+".png"});
      await page.keyboard.press("Escape");
      await dialog.waitFor({state:"detached"});
      results.push({route,title,canScroll,scrolled,fixed,classes,surface,themeControls:await page.getByRole("checkbox").count()});
    }
    return{results};
  });
  await scenario("quality-rule/book-theme-contrast", async () => {
    const route="/knowledge/quality-rules/book-theme-contrast/examples/comparison/index.html";
    await page.setViewportSize({width:1280,height:900});
    await page.goto(base+route);
    await page.locator(".fn-lab").first().waitFor();
    const results=[];
    for(const side of await page.locator(".fn-lab").all()){
      for(const label of ["正文 16px / 400","大标题 24px / 400","粗体标题 19px / 700"]){
        await side.getByRole("combobox").selectOption(label);
        await side.getByRole("slider").press("Home");
        await side.getByRole("slider").press("End");
        await side.getByRole("slider").evaluate(el=>el.focus());
        for(let i=0;i<45;i++) await page.keyboard.press("ArrowLeft");
        const text=side.locator(".q-color-surface strong");
        results.push({label,rendered:await text.evaluate(el=>({size:getComputedStyle(el).fontSize,weight:getComputedStyle(el).fontWeight})),status:await side.locator("output").innerText()});
      }
    }
    await page.screenshot({path:folder+"/contrast-thresholds.png",fullPage:true});
    return {route,results};
  });
} finally {
  const video=page.video();
  await context.close();
  await video.saveAs(folder+"/interaction.webm");
  await video.delete();
  await fs.writeFile(folder+"/result.json",JSON.stringify({base,browser:browser.version(),runtime,errors},null,2)+"\n");
  await browser.close();
}
