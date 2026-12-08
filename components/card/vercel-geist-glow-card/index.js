export function mount(root){
  root.innerHTML='<article class="geist" tabindex="0"><small>▲　VERCEL / INFRASTRUCTURE</small><h2>Edge Network</h2><p>全球边缘网络</p></article>'
  const card=root.firstChild
  card.onpointermove=e=>{
    const rect=card.getBoundingClientRect()
    card.style.setProperty('--x',(e.clientX-rect.left)+'px')
    card.style.setProperty('--y',(e.clientY-rect.top)+'px')
  }
}
