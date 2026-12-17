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

const card=document.querySelector('.card')
function fit(){card.style.zoom=Math.min(1,innerWidth/354,innerHeight/480)}
fit();addEventListener('resize',fit)
let rx=0,ry=0
function paint(){card.style.transform='rotateX('+rx+'deg) rotateY('+ry+'deg)'}
const x=spring(value=>{rx=value;paint()}),y=spring(value=>{ry=value;paint()})
card.onpointermove=e=>{
  const r=card.getBoundingClientRect(),range=reduced.matches?5:32.5
  x((.5-(e.clientY-r.top)/r.height)*range)
  y(((e.clientX-r.left)/r.width-.5)*range)
}
card.onfocus=()=>{x(6);y(-6)}
card.onblur=card.onpointerleave=card.onpointercancel=()=>{x(0);y(0)}
