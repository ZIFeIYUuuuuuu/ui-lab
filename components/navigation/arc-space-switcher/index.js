const spaces=[
 ['设计','✦','#cbc3ee',['Figma','Design notes']],
 ['研发','⌘','#9fcacd',['GitHub','Deployments']],
 ['灵感','✳','#e6bca3',['Are.na','Moodboard']],
 ['个人','☾','#b4cbb3',['Calendar','Reading list']]
]
export function mount(root){
  root.innerHTML='<section class="arc"><div class="pane"></div><nav aria-label="工作空间"></nav></section>'
  const shell=root.firstChild,pane=shell.firstChild,nav=shell.lastChild
  let current=0
  nav.innerHTML=spaces.map(([name,glyph],i)=>`<button title="${name} · ${i+1}" aria-label="${name}">${glyph}</button>`).join('')
  function select(i){
    const [name,glyph,tone,tabs]=spaces[i]
    shell.style.backgroundColor=tone
    pane.innerHTML=`<small>SPACE / 0${i+1}</small><h2>${glyph}　${name}</h2><div class="pins">${tabs.map(t=>`<div><b>${t[0]}</b>${t}</div>`).join('')}</div>`
    if(i!==current&&!matchMedia('(prefers-reduced-motion:reduce)').matches)pane.animate([{opacity:.25,transform:`translateX(${Math.sign(i-current)*32}px)`},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})
    current=i
    Array.from(nav.children).forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
  }
  Array.from(nav.children).forEach((b,i)=>b.onclick=()=>select(i))
  function shortcut(e){if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.closest('input,textarea,[contenteditable=true]')&&/^[1-4]$/.test(e.key))select(Number(e.key)-1)}
  document.addEventListener('keydown',shortcut)
  select(0)
  return ()=>document.removeEventListener('keydown',shortcut)
}
