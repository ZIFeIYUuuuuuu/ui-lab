export function mount(root){
  root.innerHTML='<section><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22"/><circle class="arc" cx="26" cy="26" r="22" pathLength="1" stroke-dasharray="1"/></svg><div><small>计时器</small><output role="timer"></output></div><nav><button aria-label="暂停">Ⅱ</button><button aria-label="增加一分钟">+1m</button><button aria-label="重置">↺</button></nav></section>'
  const [pause,add,reset]=root.querySelectorAll('button')
  let total=300000,left=total,end=Date.now()+left,running=true
  function draw(){
    if(running)left=Math.max(0,end-Date.now())
    if(!left)running=false
    const seconds=Math.ceil(left/1000)
    root.querySelector('output').textContent=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
    root.querySelector('.arc').style.strokeDashoffset=1-left/total
    pause.textContent=running?'Ⅱ':'▶';pause.setAttribute('aria-label',running?'暂停':'继续')
  }
  pause.onclick=()=>{draw();if(!left)left=total;running=!running;end=Date.now()+left;draw()}
  add.onclick=()=>{draw();total+=60000;left+=60000;end=Date.now()+left;draw()}
  reset.onclick=()=>{total=left=300000;end=Date.now()+left;running=true;draw()}
  draw();const interval=setInterval(draw,150);return ()=>clearInterval(interval)
}
