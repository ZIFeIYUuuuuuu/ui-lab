const motion = matchMedia('(prefers-reduced-motion: reduce)');
let last = 0, phase = 0, frame;
function tick(now) {
  const dt = motion.matches ? 0 : Math.min((now - (last || now))/1000, .04);
  last = now;
  phase += dt;
  draw(dt);
  if (!motion.matches) frame = requestAnimationFrame(tick);
}
function restart() {
  cancelAnimationFrame(frame);
  last = 0;
  tick(performance.now());
}
motion.addEventListener('change', restart);
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
let w, h;
new ResizeObserver(() => {
  w = canvas.clientWidth; h = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = w*scale; canvas.height = h*scale;
  ctx.setTransform(scale,0,0,scale,0,0);
  restart();
}).observe(canvas);
const dots = [];
for(let row=0;row<42;row++) for(let col=0;col<85;col++) {
  dots.push({u:col/84-.5,v:row/41,x:0,y:0,vx:0,vy:0});
}
let pointer;
canvas.onpointermove = e => { pointer = [e.offsetX,e.offsetY]; };
canvas.onpointerleave = () => { pointer = null; };
function draw(dt) {
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle='#e5e7e8';
  for(const p of dots) {
    const depth=.45+p.v*.66;
    const x=w*(.5+p.u*depth*1.06);
    const wave=Math.sin(p.u*7+p.v*5+phase*.33)*.085+Math.cos(p.u*5-p.v*3+phase*.24)*.06;
    const y=h*(.23+p.v*p.v*.55+wave);
    const dx=pointer?x-pointer[0]:0, dy=pointer?y-pointer[1]:0;
    const force=pointer?52*Math.exp(-(dx*dx+dy*dy)/3200):0;
    if(motion.matches) p.x=p.y=p.vx=p.vy=0;
    p.vx+=(dx*force-105*p.x-17*p.vx)*dt;
    p.vy+=(dy*force-105*p.y-17*p.vy)*dt;
    p.x+=p.vx*dt; p.y+=p.vy*dt;
    ctx.globalAlpha=.17+depth*.47+wave;
    const size=depth*Math.max(1.55,Math.min(w/330,3));
    ctx.fillRect(x+p.x,y+p.y,size,size);
  }
}
