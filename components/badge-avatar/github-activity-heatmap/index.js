import activity from './activity.js'
export function mount(root,counts=activity){
  root.innerHTML='<header><b>贡献活动</b><small>cli/cli · 最近 100 次提交</small></header><div class="heat"></div><output aria-live="polite"></output><footer></footer>'
  const grid=root.querySelector('.heat'),out=root.querySelector('output'),footer=root.lastChild
  const end=new Date(Object.keys(counts).sort().at(-1)+'T00:00:00Z')
  const days=7*17+end.getUTCDay()+1
  for(let n=1-days;n<=0;n++){
    const date=new Date(+end+n*86400000).toISOString().slice(0,10), count=counts[date]||0
    const cell=document.createElement('button'), label=date+' · '+count+' 次提交'
    cell.setAttribute('aria-label',label);cell.style.background='var(--l'+(count===0?0:count<3?1:count<6?2:count<10?3:4)+')'
    cell.tabIndex=n===0?0:-1
    cell.onfocus=cell.onpointerenter=()=>out.textContent=label
    cell.onkeydown=e=>{const delta={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1}[e.key];if(delta){e.preventDefault();const next=grid.children[n+days-1+delta];if(next){cell.tabIndex=-1;next.tabIndex=0;next.focus()}}}
    grid.append(cell)
    if(!n)out.textContent=label
  }
  for(const [i,name] of ['石墨单色','森林绿','琥珀金'].entries()){
    const b=document.createElement('button');b.textContent=name;b.onclick=()=>{root.dataset.palette=i;for(const child of footer.children)child.setAttribute('aria-pressed',String(child===b))};footer.append(b);if(i===1)b.click();else b.setAttribute('aria-pressed','false')
  }
}
