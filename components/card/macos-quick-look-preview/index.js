export function mount(root, params) {
  const names = ['设计规范.pdf','架构图.svg','发布清单.md']
  const pages = ['<small>DESIGN SYSTEM · 01</small><h2>色彩与排版</h2><div class="palette"></div>', '<small>SYSTEM ARCHITECTURE</small><h2>系统架构</h2>客户端　→　网关　→　服务层', '<small>RELEASE CHECKLIST</small><h2>版本发布</h2>✓　构建产物　　　□　发布确认']
  root.innerHTML = '<section><header>文件<small>空格预览</small><button aria-label="快速预览"><svg width="22" height="16" viewBox="0 0 24 16" fill="none" stroke="currentColor"><path d="M1 8Q12 -6 23 8Q12 22 1 8Z"/><circle cx="12" cy="8" r="3"/></svg></button></header>'+names.map(n=>'<button class="file"><b>'+n.split('.')[1].toUpperCase()+'</b>'+n+'</button>').join('')+'</section><dialog aria-label="快速预览"><header><button class="lights" aria-label="关闭">●</button><span></span></header><article></article><footer><button aria-label="上一个">‹</button><small></small><button aria-label="下一个">›</button></footer></dialog>'
  const dialog=root.querySelector('dialog'), rows=[...root.querySelectorAll('.file')]
  let index=0
  function select(i) {
    index=(i+3)%3
    rows.forEach((row,j)=>row.setAttribute('aria-pressed',j===index))
    dialog.querySelector('span').textContent=names[index]
    dialog.querySelector('article').innerHTML=pages[index]
    dialog.querySelector('footer small').textContent=(index+1)+' / 3'
  }
  function close(){if(dialog.classList.contains('leaving'))return;dialog.classList.add('leaving');dialog.addEventListener('animationend',()=>{dialog.close();dialog.classList.remove('leaving');rows[index].focus()},{once:true})}
  rows.forEach((row,i)=>row.onclick=()=>select(i))
  root.querySelector('header button').onclick=()=>dialog.showModal()
  const [exit,prev,next]=dialog.querySelectorAll('button')
  exit.onclick=close;prev.onclick=()=>select(index-1);next.onclick=()=>select(index+1)
  dialog.oncancel=e=>{e.preventDefault();close()}
  document.addEventListener('keydown',e=>{
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)dialog.open?close():dialog.showModal()}
    if(dialog.open && ['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1))}
  })
  select(0)
  if(params.get('preview')==='card')dialog.showModal()
}
