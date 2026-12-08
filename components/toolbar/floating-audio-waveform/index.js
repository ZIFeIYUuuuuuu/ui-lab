const pill=document.querySelector('main')
pill.innerHTML='<button class="record" aria-label="结束录音"><i></i></button><span class="wave" aria-hidden="true"></span><time></time><button class="pause" aria-label="暂停">Ⅱ</button><button class="finish" aria-label="确认完成">✓</button>'
const [record,pause,finish]=pill.querySelectorAll('button')
for(let i=0;i<20;i++){
 const bar=document.createElement('b')
 bar.style.setProperty('--height',(8+23*Math.abs(Math.sin(i*1.76)))+'px')
 bar.style.animationDelay=(-i*.17)+'s'
 bar.style.animationDuration=(.62+i%5*.13)+'s'
 pill.querySelector('.wave').append(bar)
}
let state='active',elapsed=14000,start=performance.now()
function render(){
 const sec=Math.floor((elapsed+(state==='active'?performance.now()-start:0))/1000)
 pill.querySelector('time').textContent=[Math.floor(sec/60),sec%60].map(v=>String(v).padStart(2,'0')).join(':')
 pill.dataset.state=state
 pause.disabled=finish.disabled=state==='idle'
 pause.textContent=state==='paused'?'▶':'Ⅱ'
 pause.ariaLabel=state==='paused'?'继续':'暂停'
 record.ariaLabel=state==='idle'?'开始录音':'结束录音'
}
function toggle(){state=state==='idle'?'active':'idle';elapsed=0;start=performance.now();render()}
record.onclick=finish.onclick=toggle
pause.onclick=()=>{
 if(state==='active'){elapsed+=performance.now()-start;state='paused'}
 else{start=performance.now();state='active'}
 render()
}
render()
setInterval(render,200)
