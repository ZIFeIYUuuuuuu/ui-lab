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
const palettes=[['#9a9da2','#555859'],['#788e98','#394e5b'],['#a58c79','#68584e']];
let selected=0;
const grain=document.createElement('canvas');
grain.width=grain.height=128;
const gc=grain.getContext('2d'), pixels=gc.createImageData(128,128);
for(let i=0;i<pixels.data.length;i+=4){
  const noise=Math.random()*255;
  pixels.data.set([noise,noise,noise,14],i);
}
gc.putImageData(pixels,0,0);
const texture=ctx.createPattern(grain,'repeat');
document.querySelectorAll('button').forEach((button,index,buttons)=>{
  button.onclick=()=>{
    selected=index;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));
    draw();
  };
});
function draw(){
  ctx.fillStyle='#101215';ctx.fillRect(0,0,w,h);
  palettes[selected].forEach((color,j)=>{
    ctx.save();
    ctx.translate(w*(.3+j*.42+.09*Math.sin(phase*.11+j)),h*(.28+j*.36));
    ctx.rotate(-.45+j*.65);
    ctx.scale(w*(.66-j*.14),h*.62);
    const light=ctx.createRadialGradient(0,0,0,0,0,1);
    light.addColorStop(0,color);light.addColorStop(.4,color+'aa');light.addColorStop(1,color+'00');
    ctx.fillStyle=light;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  });
  ctx.fillStyle=texture;ctx.fillRect(0,0,w,h);
}
