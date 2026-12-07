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

const svg=document.querySelector('svg'), orbit=svg.querySelector('g');
const input=document.querySelector('input'), label=svg.querySelector('textPath');
function typeset(){
  const text=input.value.trim();
  label.textContent=text;
  label.removeAttribute('textLength');
  label.parentNode.setAttribute('font-size','13');
  if(!text)return;
  const length=svg.querySelector('#orbit').getTotalLength();
  const width=label.getComputedTextLength();
  const copies=Math.max(1,Math.floor(length/(width+10)));
  label.textContent=Array(copies).fill(text).join(' ');
  const measured=label.getComputedTextLength();
  if(measured>length-8)label.parentNode.setAttribute('font-size',13*(length-8)/measured);
  label.setAttribute('textLength',length-8);
}
input.oninput=typeset;
typeset();
let speed=9,angle=0;
function draw(dt){
  const target=svg.matches(':hover')||input.matches(':focus')?1:9;
  speed+=(target-speed)*(1-Math.exp(-5*dt));
  angle=(angle+speed*dt)%360;
  orbit.setAttribute('transform','rotate('+angle+' 100 100)');
}
restart();
