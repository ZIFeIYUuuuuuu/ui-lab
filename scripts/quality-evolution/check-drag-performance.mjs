import fs from "node:fs";
import { createHash } from "node:crypto";
import { chromium, expect } from "@playwright/test";

const baseline = process.argv[2] || "http://127.0.0.1:5191/";
const candidate = process.argv[3] || "http://127.0.0.1:5205/";
const artifact = process.argv[4] || "reports/quality-evolution/evidence/drag-performance";
fs.mkdirSync(artifact,{ recursive:true });
const browser = await chromium.launch({ channel:"chrome", headless:true });
const knowledgeId = "technique/map-wxad-scroll-mock-6";
const examplePath = "knowledge/techniques/map-wxad-scroll-mock-6/examples/recommended/index.html";
const results = [];

async function measure(site, label) {
  const context = await browser.newContext({
    viewport:{ width:1280,height:850 },
    recordVideo:{ dir:artifact },
  });
  const page = await context.newPage();
  const session = await context.newCDPSession(page);
  const errors = [];
  page.on("pageerror",error=>errors.push(error.message));
  await session.send("Performance.enable");
  const samples = [];
  const url = new URL(examplePath, site).href;
  const sourcePath = "knowledge/techniques/map-wxad-scroll-mock-6/implementation/Component.jsx";
  const sourceResponse = await context.request.get(new URL(sourcePath, site).href);
  if(!sourceResponse.ok())throw new Error("无法读取实测入口的组件源码");
  const sourceSha256=createHash("sha256").update(await sourceResponse.body()).digest("hex");
  try {
    for(const frequency of ["60","15"]) {
      for(let iteration=1;iteration<=3;iteration++) {
        await page.goto(url);
        const list = page.getByLabel("拖动档案列表");
        await list.waitFor({state:"visible"});
        await page.getByRole("combobox", {name:"目标更新率"}).selectOption(frequency);
        await list.hover();
        const box = await list.boundingBox();
        const beforeMetrics = await session.send("Performance.getMetrics");
        const capture = await page.evaluate(() => {
          const list = document.querySelector('[aria-label="拖动档案列表"]');
          const started = performance.now();
          const trace = [];
          let last = started;
          let observer;
          const longTasks=[];
          const shifts=[];
          const input=[];
          const captureInput = event => input.push({ type:event.type, elapsed:performance.now()-started, y:event.clientY });
          for(const type of ["pointerdown","pointermove","pointerup"]) list.addEventListener(type,captureInput);
          if (PerformanceObserver.supportedEntryTypes.includes("longtask")) {
            observer = new PerformanceObserver(entries=>longTasks.push(...entries.getEntries().map(e=>e.duration)));
            observer.observe({type:"longtask"});
          }
          const shiftObserver = new PerformanceObserver(entries=>shifts.push(...entries.getEntries().filter(e=>!e.hadRecentInput).map(e=>e.value)));
          shiftObserver.observe({type:"layout-shift"});
          function read(now) {
            trace.push({ sinceStart: now-started, dt: now-last, scrollTop:list.scrollTop });
            last=now;
            if(now-started<4700) requestAnimationFrame(read);
          }
          requestAnimationFrame(read);
          window.__dragTrial={trace,longTasks,shifts,input,finish:()=>{
            observer?.disconnect();
            shiftObserver.disconnect();
            for(const type of ["pointerdown","pointermove","pointerup"]) list.removeEventListener(type,captureInput);
          }};
          return list.scrollTop;
        });
        const x = box.x + box.width / 2;
        const y = box.y + box.height - 18;
        await page.mouse.move(x,y);
        await page.mouse.down();
        await page.mouse.move(x,y-87,{steps:7});
        await page.mouse.up();
        const outcome = page.locator(".fn-lab output");
        await expect(outcome).toContainText("惯性位移",{timeout:9700});
        const afterMetrics = await session.send("Performance.getMetrics");
        const trace = await page.evaluate(() => {
          const {trace,longTasks,shifts,input,finish}=window.__dragTrial;
          finish();
          return {trace,longTasks,shifts,input};
        });
        const metricMap = (metrics) => Object.fromEntries(metrics.metrics.map(item => [item.name,item.value]));
        const previous=metricMap(beforeMetrics);
        const next=metricMap(afterMetrics);
        const diff=Object.fromEntries(["LayoutCount","RecalcStyleCount","ScriptDuration","TaskDuration","JSHeapUsedSize"].map(k=>[k,next[k]-previous[k]]));
        const values=trace.trace.map(sample=>sample.dt).sort((a,b)=>a-b);
        samples.push({
          hz:Number(frequency), iteration, captureStartScrollTop:capture, outcome:await outcome.innerText(),
          p95Frame:values[Math.floor(.95*(values.length-1))], maxFrame:values.at(-1),
          framesOver33ms:values.filter(dt=>dt>33.5).length, metrics:diff, ...trace,
        });
        if(iteration===1) await page.screenshot({ path:artifact+"/"+label+"-"+frequency+"hz.png" });
      }
    }
  } finally {
    const video=page.video();
    await context.close();
    if(samples.length){await video.saveAs(artifact+"/"+label+".webm");await video.delete();}
    results.push({ label, site, url, knowledgeId, sourceSha256, samples, errors });
  }
}
try {
  await measure(baseline,"baseline");
  await measure(candidate,"candidate");
} finally {
  fs.writeFileSync(artifact+"/results.json",JSON.stringify({browser:browser.version(),results},null,2)+"\n");
  await browser.close();
}
