const reduced=matchMedia('(prefers-reduced-motion: reduce)')

function spring(draw,initial=0){
  let x=initial,v=0,target=x,frame,last
  function step(now){
    const dt=Math.min((now-last)/1000,.05)
    last=now
    // Analytical damped oscillator, stiffness 100 and damping 10.
    const w=Math.sqrt(75),d=x-target,a=(v+5*d)/w
    const c=Math.cos(w*dt),s=Math.sin(w*dt),decay=Math.exp(-5*dt)
    x=target+decay*(d*c+a*s)
    v=decay*((a*w-5*d)*c-(d*w+5*a)*s)
    if(reduced.matches || Math.abs(x-target)+Math.abs(v)<.001){
      x=target;v=0;frame=null
    }else frame=requestAnimationFrame(step)
    draw(x)
  }
  return value=>{
    target=value
    if(!frame){last=performance.now();frame=requestAnimationFrame(step)}
  }
}

const main=document.querySelector('main')
function fit(){
  main.style.zoom=1
  main.style.zoom=Math.min(1,innerHeight>=main.offsetHeight?1:(innerHeight-6)/main.offsetHeight,innerWidth/340)
}
fit();document.fonts.ready.then(fit);addEventListener('resize',fit)
for(const row of document.links){
  const img=row.querySelector('img'),title=row.querySelector('strong'),arrow=row.querySelector('svg')
  const left=spring(v=>img.style.left=v+'%',65),top=spring(v=>img.style.top=v+'%',50)
  const reveal=spring(v=>{
    img.style.transform='translate(-50%,-50%) scale('+v+') rotate('+(25*v-12.5)+'deg)'
    arrow.style.opacity=v
    arrow.style.transform='translateX('+(25-25*v)+'%)'
    title.style.transform='translateX('+(-16*v)+'px)'
  })
  const letters=Array.from(title.children,c=>spring(v=>c.style.transform='translateX('+v+'px)'))
  let timers=[]
  function show(on){
    timers.forEach(clearTimeout)
    reveal(+on)
    timers=letters.map((move,i)=>setTimeout(()=>move(on?16:0),on&&!reduced.matches?250+i*75:0))
  }
  row.onpointerenter=()=>show(true)
  row.onfocus=()=>show(true)
  row.onpointerleave=row.onblur=()=>show(false)
  row.onpointermove=e=>{
    const r=row.getBoundingClientRect()
    left(70-10*(e.clientX-r.left)/r.width)
    top(60-20*(e.clientY-r.top)/r.height)
  }
}
