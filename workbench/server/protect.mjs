// Lock checks use the real parent version in the installed browser.
export async function checkProtected(origin,project,version,targets,css){
  if(!targets?.length)return;
  const {chromium}=await import('@playwright/test');
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage({viewport:{width:960,height:720}});
    const url=new URL(project.route,origin);
    url.searchParams.set('studioProject',project.id);
    url.searchParams.set('studioVersion',version.id);
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(({id,css})=>document.querySelector('style[data-studio-sheet="'+id+'"]')?.textContent===css,{id:project.id,css:version.css});
    for(const target of targets)await page.locator(target.selector).first().waitFor({state:'attached',timeout:8000});
    const changed=await page.evaluate(async({targets,css,id})=>{
      const keyStyles=['width','height','display','gap','padding','margin','border','borderRadius','font','color','background','boxShadow','objectFit','objectPosition','gridTemplateColumns','alignItems','strokeWidth','fill','transform'];
      const snapshot=el=>[el,...el.querySelectorAll('*')].map(node=>{
        const c=getComputedStyle(node);
        return keyStyles.map(k=>c[k]);
      });
      const nodes=targets.map(t=>{
        const items=document.querySelectorAll(t.selector);
        if(items.length!==1)throw Error('锁定对象已变动，请重新指认 '+t.label);
        return items[0];
      });
      const before=nodes.map(node=>JSON.stringify(snapshot(node)));
      document.querySelector('style[data-studio-sheet="'+id+'"]').textContent=css;
      await new Promise(requestAnimationFrame);
      return targets.filter((_,i)=>before[i]!==JSON.stringify(snapshot(nodes[i]))).map(t=>t.label||t.selector);
    },{id:project.id,targets,css});
    if(changed.length)throw Error('改动会影响已锁定区域：'+changed.join('、')+'。请选择其他范围或解锁。');
  }finally{await browser.close()}
}
