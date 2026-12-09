export function mount(root){
 root.innerHTML='<header><h2>音频解码板</h2><small>DAC / REV.03</small></header><div class="panels"><div class="panel source" tabindex="0" role="group" aria-label="使用方向键移动取景框"><span class="frame"></span></div><div class="panel detail" aria-label="局部放大图"></div></div><footer><small>局部检查 · 2.5×</small><output></output></footer>';
 const source=root.querySelector('.source'),frame=root.querySelector('.frame'),detail=root.querySelector('.detail');
 let x=.5,y=.5;
 function move(a,b){x=Math.max(.2,Math.min(.8,a));y=Math.max(.2,Math.min(.8,b));frame.style.left=(x-.2)*100+'%';frame.style.top=(y-.2)*100+'%';detail.style.backgroundPosition=(x-.2)/.6*100+'% '+(y-.2)/.6*100+'%';root.querySelector('output').textContent='X '+Math.round(x*300)+'  Y '+Math.round(y*200)}
 source.onpointermove=e=>{const r=source.getBoundingClientRect();root.classList.add('active');move((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)};
 source.onpointerleave=source.onblur=()=>root.classList.remove('active');source.onfocus=()=>root.classList.add('active');
 source.onkeydown=e=>{const delta={ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,-.03],ArrowDown:[0,.03]}[e.key];if(delta){e.preventDefault();root.classList.add('active');move(x+delta[0],y+delta[1])}};move(x,y)
}
