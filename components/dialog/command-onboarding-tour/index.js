export function mount(root) {
  root.innerHTML = `<section><header><strong>◈　Atlas</strong><input aria-label="搜索项目" placeholder="⌕　搜索项目"><span>发布 ↗</span></header><article><small>产品团队 / 项目</small><h2>版本规划</h2><div class="tools">☷　列表　 ·　筛选</div>${['导航结构','组件规范','发布说明'].map((s,i)=>`<div class="row"><small style="margin:0">AT–0${i+1}</small>${s}<small>进行中</small></div>`).join('')}</article><button class="replay">重播引导</button></section><div class="hole"></div><aside role="dialog" aria-label="工作台引导"><small></small><b aria-live="polite"></b><p></p><footer><button class="skip">跳过</button><button class="prev">上一步</button><button class="next">下一步</button></footer></aside>`;
  const get = s => root.querySelector(s);
  const steps = [['input','搜索项目','输入关键词，快速找到团队项目。'],['.tools','整理工作视图','从工具栏切换列表或筛选项目。'],['header span','发布版本','准备好后，从这里发布团队更新。']];
  let step = 0;
  function render() {
    const dialog = get('aside'), hole = get('.hole');
    const active = step >= 0 && step < steps.length;
    dialog.hidden = hole.hidden = !active;
    get('section').inert = active;
    if (!active) return;
    const [selector,title,description] = steps[step];
    get('aside small').textContent = '工作台导览　 /　0'+(step+1)+' · 03';
    get('aside b').textContent = title;
    get('aside p').textContent = description;
    get('.prev').disabled = step === 0;
    get('.next').textContent = step === 2 ? '完成' : '下一步';
    const target=get(selector).getBoundingClientRect(), base=root.getBoundingClientRect();
    const x=target.left-base.left-4,y=target.top-base.top-4;
    Object.assign(hole.style,{left:x+'px',top:y+'px',width:target.width+6+'px',height:target.height+6+'px'});
    const center=x+target.width/2, left=Math.max(5,Math.min(center-dialog.offsetWidth/2,root.clientWidth-dialog.offsetWidth-5));
    const below=y+target.height+14, above=below+dialog.offsetHeight>root.clientHeight && y>dialog.offsetHeight+6;
    dialog.classList.toggle('above',above);
    Object.assign(dialog.style,{left:left+'px',top:(above?y-dialog.offsetHeight-8:Math.min(below,root.clientHeight-dialog.offsetHeight-3))+'px'});
    dialog.style.setProperty('--arrow',Math.max(12,Math.min(dialog.offsetWidth-20,center-left))+'px');
  }
  function go(n){step=n;render();get(step>=0 && step<3?'.next':'.replay').focus()}
  get('.next').onclick=()=>go(step+1);get('.prev').onclick=()=>go(step-1);
  get('.skip').onclick=()=>go(-1);get('.replay').onclick=()=>go(0);
  root.onkeydown=e=>{if(e.key==='Escape')go(-1)};
  const observer=new ResizeObserver(render);observer.observe(root);go(0);
  return ()=>observer.disconnect();
}
