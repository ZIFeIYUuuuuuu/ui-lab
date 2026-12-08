const tools = [
  ['v','移动','M5 3l12 9-6 1-3 6z'],['f','画框','M7 2v16m8-16v16M3 6h16M3 14h16'],
  ['r','矩形','M4 4h13v13H4z'],['t','文字','M3 5V3h15v2m-7.5-2v15m-4 0h8'],
  ['c','批注','M3 4h15v10H9l-5 4v-4H3z']
]
export function mount(root) {
  root.innerHTML = `<div class="design-canvas"><output></output><div class="island" role="group" aria-label="画布工具">${tools.map(([key,label,path]) => `<button data-key="${key}" title="${label} (${key.toUpperCase()})" aria-label="${label}"><svg viewBox="0 0 21 21"><path d="${path}"/></svg></button>${key==='r'?'<button class="disclose" aria-label="选择形状" aria-expanded="false">⌃</button>':''}`).join('')}<div class="shapes" hidden>${['矩形','圆形','直线'].map(shape=>`<button>${shape}</button>`).join('')}</div></div></div>`
  const menu = root.querySelector('.shapes')
  const toggle = root.querySelector('.disclose')
  const buttons = [...root.querySelectorAll('[data-key]')]
  const shape = buttons[2]
  function expand(open) {
    menu.hidden = !open
    toggle.setAttribute('aria-expanded',open)
  }
  function select(button) {
    buttons.forEach(item=>item.setAttribute('aria-pressed',item===button))
    root.querySelector('output').textContent = button.ariaLabel+'工具 · '+button.dataset.key.toUpperCase()
    expand(false)
  }
  buttons.forEach(button=>button.onclick=()=>select(button))
  toggle.onclick=()=>expand(menu.hidden)
  const paths = [tools[2][2],'M10 3a7 7 0 1 0 .01 0z','M3 17L17 3']
  ;[...menu.children].forEach((option,index)=>option.onclick=()=>{
    shape.ariaLabel=option.textContent
    shape.title=option.textContent+' (R)'
    shape.querySelector('path').setAttribute('d',paths[index])
    select(shape)
    shape.focus()
  })
  function keydown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input,textarea,[contenteditable=true]')) return
    if(event.key==='Escape' && !menu.hidden){expand(false);toggle.focus()}
    const button=buttons.find(item=>item.dataset.key===event.key.toLowerCase())
    if(button) select(button)
  }
  document.addEventListener('keydown',keydown)
  select(buttons[0])
  return ()=>document.removeEventListener('keydown',keydown)
}
