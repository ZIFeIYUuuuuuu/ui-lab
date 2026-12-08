export function mount(root){
 root.innerHTML='<div class="bar"><strong>动态列表</strong><button>模拟下拉</button></div><div class="viewport"><div class="ring" aria-hidden="true">↓</div><div class="feed" tabindex="0" aria-label="下拉刷新动态列表"><div class="rows" aria-live="polite"></div></div></div>';
 const button=root.querySelector("button"), feed=root.querySelector(".feed"),rows=feed.firstElementChild,ring=root.querySelector(".ring");
 function record(label){
  const date=new Date(),row=document.createElement("div"),time=document.createElement("time");
  time.dateTime=date.toISOString();time.textContent=date.toLocaleTimeString("zh-CN",{hour12:false});
  row.append(label,time);rows.prepend(row);
 }
 record("日志已打开");
 let start=null,distance=0,busy=false;
 function pull(value){
  distance=value;feed.style.transform='translateY('+value+'px)';
  ring.style.setProperty("--angle",Math.min(360,value*8)+"deg");ring.style.transform='rotate('+value*2+'deg)';
 }
 async function refresh(){
  if(busy)return;
  busy=true;button.disabled=true;button.textContent="刷新中…";feed.scrollTop=0;pull(46);
  await Promise.all(feed.getAnimations().map(a=>a.finished.catch(()=>{})));
  record("已刷新日志");pull(0);button.textContent="模拟下拉";button.disabled=false;busy=false;
 }
 button.onclick=refresh;
 feed.onpointerdown=e=>{
  if(busy||feed.scrollTop>0||e.button!==0||!e.isPrimary)return;
  start=e.clientY;feed.setPointerCapture(e.pointerId);feed.classList.add("drag");
 };
 feed.onpointermove=e=>{
  if(start!==null&&e.isPrimary)pull(84*(1-Math.exp(-Math.max(0,e.clientY-start)/90)));
 };
 function finish(commit){
  if(start===null)return;
  start=null;feed.classList.remove("drag");
  if(commit&&distance>=45)refresh();else pull(0);
 }
 feed.onpointerup=()=>finish(true);feed.onpointercancel=()=>finish(false);
 feed.onscroll=()=>feed.style.touchAction=feed.scrollTop>0?"pan-y":"pan-up";
}
