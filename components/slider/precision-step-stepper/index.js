export function mount(root) {
  root.classList.add('control','precision')
  root.innerHTML='<header><h2>强度</h2><small>0 — 100</small></header><div class="dial"><button aria-label="减一">−</button><output tabindex="0" role="spinbutton" aria-label="强度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">50</output><button aria-label="加一">+</button></div><div class="scale"></div>'
  let value=50, timer, started, repeated=false
  const buttons=root.querySelectorAll('button'), out=root.querySelector('output')
  const stop=()=>clearTimeout(timer)
  function change(delta){
    const next=Math.min(100,Math.max(0,value+delta))
    if(next===value)return
    value=next
    out.textContent=value
    out.setAttribute('aria-valuenow',value)
    root.style.setProperty('--level',value+'%')
    buttons[0].disabled=value===0
    buttons[1].disabled=value===100
    const limit=value===0 || value===100
    if(limit)stop()
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      out.animate([{transform:'translateY('+delta*4+'px)',opacity:.6},{}],100)
      if(limit)root.animate([{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{}],140)
    }
  }
  buttons.forEach((button,index)=>{
    const delta=index*2-1
    button.onpointerdown=e=>{
      if(e.button!==0 || !e.isPrimary)return
      stop();repeated=false;started=performance.now()
      button.setPointerCapture(e.pointerId)
      const repeat=()=>{
        repeated=true;change(delta)
        if(!button.disabled)timer=setTimeout(repeat,Math.max(36,145-(performance.now()-started-350)*.1))
      }
      timer=setTimeout(repeat,350)
    }
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=stop
    button.onclick=e=>{if(!repeated || e.detail===0)change(delta);repeated=false}
  })
  root.onkeydown=e=>{
    if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();change(e.key==='ArrowUp'?1:-1)}
  }
}
