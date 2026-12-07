export function mount(root){
root.innerHTML="<small>TYPE SCALE</small><h1>Type specimen</h1><section><label><button aria-pressed=\"false\"><span>Aa⁻</span></button></label><label><button aria-pressed=\"true\"><span>Aa</span></button></label><label><button aria-pressed=\"false\"><span>Aa⁺</span></button></label></section>";
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

const title = root.querySelector('h1');
root.querySelectorAll('label').forEach((zone,index)=>{
  const button = zone.firstElementChild;
  let x=0,y=0,vx=0,vy=0,tx=0,ty=0,frame=0,last=0;
  function tick(time){
    const dt=Math.min((time-last)/1000,1/60);
    last=time;
    vx+=((tx-x)*400-vx*22)*dt;
    vy+=((ty-y)*400-vy*22)*dt;
    x+=vx*dt; y+=vy*dt;
    button.style.transform='translate('+x+'px,'+y+'px)';
    button.firstElementChild.style.transform='translate('+x*.4+'px,'+y*.4+'px)';
    frame=Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(vx)+Math.abs(vy)>.02 ? requestAnimationFrame(tick):0;
  }
  function start(){if(!frame)frame=requestAnimationFrame(tick)}
  zone.onpointermove=e=>{
    if(reduced.matches)return;
    const r=zone.getBoundingClientRect();
    tx=(e.clientX-r.left-r.width/2)*.25;
    ty=(e.clientY-r.top-r.height/2)*.25;
    start();
  };
  zone.onpointerleave=()=>{tx=ty=0;start()};
  button.setAttribute('aria-label',['小字号','中字号','大字号'][index]);
  button.onclick=()=>{
    root.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===button));
    title.style.fontSize=[32,40,48][index]+'px';
  };
});
}
