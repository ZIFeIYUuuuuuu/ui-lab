export function mount(root){
root.innerHTML="<small>READING NOTES</small><h1>Margin notes</h1><button aria-label=\"点赞\" aria-pressed=\"false\"><i>♡</i><b aria-hidden=\"true\"><em>128<br>129</em></b></button>";
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

const button=root.querySelector('button'),heart=root.querySelector('i');
button.onclick=()=>{
 const liked=button.getAttribute('aria-pressed')!=='true';
 button.setAttribute('aria-pressed',liked);
 button.setAttribute('aria-label',(liked?'取消点赞，129':'点赞，128')+' 次赞');
 heart.textContent=liked?'♥':'♡';
 if(!reduced.matches && liked){
  heart.animate([{transform:'scale(.8)'},{transform:'scale(1.24)'},{transform:'scale(1)'}],{duration:320});
  for(let n=0;n<8;n++){
   const dot=document.createElement('u');
   heart.append(dot);
   const angle=n*Math.PI/4;
   dot.animate([{opacity:1,transform:'translate('+12*Math.cos(angle)+'px,'+12*Math.sin(angle)+'px)'},{opacity:0,transform:'translate('+31*Math.cos(angle)+'px,'+31*Math.sin(angle)+'px)'}],{duration:400,easing:'ease-out'}).onfinish=()=>dot.remove();
  }
 }
};
}
