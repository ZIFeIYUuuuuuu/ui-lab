export function mount(root) {
  root.classList.add('magic-study')
  const points = [[52,40,'文本'],[52,106,'图像'],[52,172,'音频'],[246,106,'推理引擎'],[438,106,'输出']]
  const paths = [[0,3],[1,3],[2,3],[3,4]].map(([a,b],i)=>{
    const [x,y]=points[a], [end,height]=points[b], middle=(x+end)/2
    const d='M'+x+' '+y+' C'+middle+' '+y+' '+middle+' '+height+' '+end+' '+height
    return '<path class="track" d="'+d+'"/><path class="pulse" style="animation-delay:-'+i*0.7+'s" d="'+d+'" pathLength="100" stroke="url(#beam)" fill="none" stroke-width="3" stroke-linecap="round"/>'
  })
  root.innerHTML='<svg class="diagram" viewBox="0 0 490 212" role="img" aria-label="文本、图像、音频汇入推理引擎并输出"><defs><linearGradient id="beam"><stop stop-color="#46afcd"/><stop offset=".55" stop-color="#7561ef"/><stop offset="1" stop-color="#cf84ea"/></linearGradient></defs>'+paths.join('')+points.map(([x,y,label],i)=>'<g transform="translate('+x+' '+y+')"><rect class="tile" x="-34" y="-23" width="68" height="46" rx="13"/><text y="4">'+label+'</text></g>').join('')+'</svg><button>单向流动</button><button>暂停</button>'
  const [direction,pause]=root.querySelectorAll('button')
  direction.onclick=()=>direction.textContent=root.classList.toggle('bidirectional')?'双向流动':'单向流动'
  pause.onclick=()=>pause.textContent=root.classList.toggle('paused')?'继续':'暂停'
}
