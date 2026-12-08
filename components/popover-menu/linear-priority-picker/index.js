const names=['无优先级','紧急','高','中','低']
function icon(i){
  const bars=[0,1,2].map((n)=>`<rect x="${2+n*5}" y="${10-n*4}" width="3" height="${4+n*4}" rx="1" opacity="${n<5-i?1:.2}"/>`).join('')
  return `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">${i===1?'<rect width="16" height="16" rx="4" fill="#df7543"/><path d="M8 3v6m0 2v2" stroke="white" stroke-width="2"/>':i?bars:'<path d="M2 8h12" stroke="currentColor" stroke-dasharray="2 2"/>'}</svg>`
}
export function mount(root){
  root.innerHTML='<div class="issue"><small>ENG–218</small><strong>优化搜索响应</strong><button aria-haspopup="menu" aria-expanded="false"></button><div role="menu" aria-label="优先级" hidden></div></div>'
  const trigger=root.querySelector('button'), menu=root.querySelector('[role=menu]')
  let selected=3
  menu.innerHTML=names.map((name,i)=>`<button role="menuitemradio" tabindex="-1">${icon(i)} ${name}<kbd>${i}</kbd></button>`).join('')
  const items=[...menu.children]
  function update(){
    trigger.innerHTML=icon(selected)+names[selected]+'<kbd>P</kbd>'
    items.forEach((item,i)=>item.setAttribute('aria-checked',i===selected))
  }
  function toggle(open,focus=true){
    menu.hidden=!open
    trigger.setAttribute('aria-expanded',open)
    if(focus)(open?items[selected]:trigger).focus()
  }
  function pick(i){selected=i;update();toggle(false)}
  items.forEach((item,i)=>item.onclick=()=>pick(i))
  trigger.onclick=()=>toggle(menu.hidden)
  const abort=new AbortController(), options={signal:abort.signal}
  document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))toggle(false,false)},options)
  root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))toggle(false,false)},options)
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,[contenteditable=true]'))return
    if(e.key.toLowerCase()==='p')toggle(menu.hidden)
    else if(menu.hidden)return
    else if(/^[0-4]$/.test(e.key))pick(Number(e.key))
    else if(e.key==='Escape')toggle(false)
    else if(['ArrowDown','ArrowUp'].includes(e.key))items[(items.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:4))%5].focus()
    else return
    e.preventDefault()
  },options)
  update()
  return ()=>abort.abort()
}
