const glyphs=['M-7 -4l7 -4 7 4-7 4z M-7 1l7 4 7-4','M-6 -7h9l4 4v10H-6z M-3 1h7','M-7 4l4-8 4 10 5-13','M-6 -6h12v12H-6z M-3 -9v3m6-3v3','M-7 0l5-5m-5 5 5 5m4-10 5 5-5 5','M0 -8l7 8-7 8-7-8z']
export function mount(root){
  root.classList.add('magic-study')
  root.innerHTML='<svg class="diagram" viewBox="-130 -130 260 260" aria-label="工具图标环"><circle class="track" r="62"/><circle class="track" r="106"/><rect x="-23" y="-23" width="46" height="46" rx="14" fill="currentColor"/><path d="M-12 7l8-17 4 9 4-9 8 17" stroke="var(--ui-bg)" stroke-width="3" fill="none"/>'+glyphs.map((d,i)=>'<g class="satellite"><circle class="tile" r="15"/><path d="'+d+'" fill="none" stroke="'+['#8374cf','#368baa','#b47c4c'][i%3]+'" stroke-width="1.7" stroke-linejoin="round"/></g>').join('')+'</svg><button>暂停公转</button>'
  const svg=root.querySelector('svg'),button=root.querySelector('button'),motion=matchMedia('(prefers-reduced-motion: reduce)')
  const animations=[...svg.querySelectorAll('.satellite')].map((node,i)=>{
    const radius=i<3?62:106, angle=i%3*120+(i<3?0:28), turn=i<3?360:-360
    const transform=a=>'rotate('+a+'deg) translateX('+radius+'px) rotate('+(-a)+'deg)'
    return node.animate([{transform:transform(angle)},{transform:transform(angle+turn)}],{duration:i<3?17000:26000,iterations:Infinity})
  })
  let paused=false
  function sync(){animations.forEach(a=>paused||motion.matches?a.pause():a.play());button.textContent=paused?'继续公转':'暂停公转'}
  button.onclick=svg.onclick=()=>{paused=!paused;sync()}
  svg.onpointerenter=()=>animations.forEach(a=>a.updatePlaybackRate(.22))
  svg.onpointerleave=()=>animations.forEach(a=>a.updatePlaybackRate(1))
  motion.addEventListener('change',sync);sync()
}
