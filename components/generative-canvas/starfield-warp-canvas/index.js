const query = new URLSearchParams(location.search);
document.body.dataset.mode = query.get('preview') === 'card' ? 'card' : query.get('embed') === '1' ? 'embed' : 'default';
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const stars=Array.from({length:420},()=>({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random()+.01}));
let held=false,burst=0,speed=0,last=0;
function frame(time){
  const dt=Math.min((time-last)/1000,.04);last=time;
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
  speed+=((held||time<burst?1:0)-speed)*(1-Math.exp(-dt*4));
  document.querySelector('output').value=speed>.1?'跃迁中':'巡航中';
  for(const s of stars){
    if(!reduced.matches)s.z-=dt*(.026+speed*.72);
    if(s.z<.016)s.z=1;
    const x=s.x*w*.55,y=s.y*h*.55,tail=s.z+(reduced.matches?0:.065*speed);
    ctx.strokeStyle='rgba(214,229,247,'+(.2+.7*(1-s.z))+')';
    ctx.beginPath();ctx.moveTo(w/2+x/tail,h/2+y/tail);ctx.lineTo(w/2+x/s.z+.65,h/2+y/s.z+.65);ctx.stroke();
  }
  requestAnimationFrame(frame);
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);held=true};
canvas.onlostpointercapture=()=>held=false;
document.querySelector('button').onclick=()=>burst=performance.now()+1600;
requestAnimationFrame(frame);
