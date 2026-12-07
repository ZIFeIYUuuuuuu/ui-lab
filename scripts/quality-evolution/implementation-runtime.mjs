import fs from 'node:fs';
import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';

const base = (process.env.QUALITY_URL || 'http://127.0.0.1:5190').replace(/\/$/,'') + '/';
const output = process.env.QUALITY_RUNTIME_REPORT || 'reports/quality-evolution/implementation-runtime-baseline.json';
const manifest = JSON.parse(fs.readFileSync('catalog/example-registry.json'));
const browser = await chromium.launch({channel:'chrome'});
const records = {};
const results = [];
const contexts = await Promise.all(Array.from({length:4},()=>browser.newContext({viewport:{width:860,height:690}})));
await Promise.all(contexts.map(async context=>{
  const page=await context.newPage();
  let errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  for(let ex; (ex=manifest.shift());){
    try{
      errors=[];
      const response=await page.goto(base+ex.path);
      await page.locator('.stage-content > :not(.stage-loading):not([role=alert])').first().waitFor({timeout:10000});
      const state=await page.locator('.stage-content').evaluate(stage=>{
        const names=['type','title','aria-label','aria-pressed','aria-expanded','role','checked','value'];
        function tree(el,isRoot=false){
          const attrs=names.flatMap(name=>el.hasAttribute(name)?[[name,el.getAttribute(name)]]:[]);
          if(isRoot) return [...el.children].map(e=>tree(e));
          if(el.classList.contains('fn-lab') || el.hasAttribute('data-demo-ready')) return [...el.children].map(e=>tree(e));
          const text=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).filter(Boolean);
          return [el.tagName.toLowerCase(), attrs, text, [...el.children].map(e=>tree(e))];
        }
        return { tree:tree(stage,true), controls:stage.querySelectorAll('button,input,select,textarea,a[href],[tabindex]').length };
      });
      const sha256=createHash('sha256').update(JSON.stringify(state.tree)).digest('hex');
      records[ex.id]={status:response.status(),errors,controls:state.controls,sha256};
      if(response.status()!==200||errors.length)results.push(ex.id);
    }catch(error){
      records[ex.id]={error:String(error)};
      results.push(ex.id);
    }
  }
}));
await browser.close();
fs.writeFileSync(output,JSON.stringify({method:'独立 HTML 入口实际载入。记录初始交互语义树哈希、控件数、HTTP 状态及未处理异常。未执行逐条操作验收。',records,errors:results},null,2)+'\n');
console.log(Object.keys(records).length,results);
