export function mount(root){
 root.innerHTML='<div class="control" role="group" aria-label="时间范围"><i></i></div>'
 const bar=root.firstChild,thumb=bar.firstChild
 let selected=0,drag=null
 const labels=['日','周','月','年']
 function place(value){thumb.style.transform='translateX('+value*100+'%)'}
 function select(i){selected=i;place(i);buttons.forEach((b,n)=>b.setAttribute('aria-pressed',i===n))}
 const buttons=labels.map((label,i)=>{
  const b=document.createElement('button');b.textContent=label;bar.append(b)
  b.onclick=e=>{if(e.detail===0||!suppressClick)select(i)}
  b.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();const n=(i+(e.key==='ArrowRight'?1:3))%4;select(n);buttons[n].focus()}}
  return b
 })
 let suppressClick=false
 bar.onpointerdown=e=>{
  suppressClick=false
  if(e.button!==0||e.target!==buttons[selected])return
  drag={id:e.pointerId,start:e.clientX,value:selected};bar.setPointerCapture(e.pointerId);bar.classList.add('drag')
 }
 bar.onpointermove=e=>{if(drag?.id!==e.pointerId)return;drag.value=Math.min(3,Math.max(0,selected+(e.clientX-drag.start)/thumb.offsetWidth));place(drag.value)}
 function end(e){if(drag?.id!==e.pointerId)return;suppressClick=true;bar.classList.remove('drag');select(e.type==='pointerup'?Math.round(drag.value):selected);drag=null}
 bar.onpointerup=end;bar.onpointercancel=end;bar.onlostpointercapture=end
 select(0)
}
