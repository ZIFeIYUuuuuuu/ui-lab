export function mount(stage){
  const canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d'),cells=new Map(),size=23;
  let frame=0,previous;
  function draw(now){
    frame=0;
    const w=stage.clientWidth,h=stage.clientHeight,d=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    ctx.fillStyle=getComputedStyle(stage).getPropertyValue('--ui-border');
    for(let x=0;x<w;x+=size)ctx.fillRect(x,0,1,h);
    for(let y=0;y<h;y+=size)ctx.fillRect(0,y,w,1);
    ctx.fillStyle=document.documentElement.dataset.uiTheme==='dark'?'#a3d9bf':'#33876d';
    for(const [key,cell] of cells){
      const alpha=Math.max(0,1-(now-cell.time)/1600);
      if(!alpha){cells.delete(key);continue}
      ctx.globalAlpha=.6*alpha*alpha;ctx.fillRect(cell.x*size+1,cell.y*size+1,size-1,size-1);
    }
    ctx.globalAlpha=1;if(cells.size)refresh();
  }
  function refresh(){if(!frame)frame=requestAnimationFrame(draw)}
  canvas.onpointermove=e=>{
    const x=e.offsetX,y=e.offsetY,[a,b]=previous||[x,y],steps=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/8));
    for(let i=1;i<=steps;i++){const col=Math.floor((a+(x-a)*i/steps)/size),row=Math.floor((b+(y-b)*i/steps)/size);cells.set(col+','+row,{x:col,y:row,time:performance.now()})}
    previous=[x,y];refresh();
  };
  canvas.onpointerleave=()=>{previous=null};
  stage.parentElement.querySelector('#clear').onclick=()=>{cells.clear();previous=null;refresh()};
  new ResizeObserver(refresh).observe(stage);return refresh;
}
