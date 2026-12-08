export function mount(stage){
  const canvas=stage.querySelector('canvas'), ctx=canvas.getContext('2d');
  let pointer, angles=[], frame=0, last=0;
  function draw(now){
    frame=0;
    const w=stage.clientWidth,h=stage.clientHeight,dpr=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);angles=[];
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const blend=matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-Math.min(50,now-last)/65);
    last=now;
    let moving=false,i=0;
    ctx.strokeStyle=getComputedStyle(stage).color;ctx.lineCap='round';ctx.lineWidth=2;
    for(let y=(h%22)/2+11;y<h;y+=22)for(let x=(w%22)/2+11;x<w;x+=22){
      const target=pointer?Math.atan2(pointer.y-y,pointer.x-x):-Math.PI/3;
      const a=angles[i]??-Math.PI/3;
      const delta=Math.atan2(Math.sin(2*(target-a)),Math.cos(2*(target-a)))/2;
      const next=a+delta*blend;
      angles[i++]=next;moving ||=Math.abs(delta)>.001;
      ctx.globalAlpha=.36+(pointer ? .62*Math.exp(-Math.hypot(pointer.x-x,pointer.y-y)/85):0);
      const dx=6*Math.cos(next),dy=6*Math.sin(next);
      ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x+dx,y+dy);ctx.stroke();
    }
    if(moving)refresh();
  }
  function refresh(){if(!frame)frame=requestAnimationFrame(draw)}
  canvas.onpointermove=e=>{pointer={x:e.offsetX,y:e.offsetY};refresh()};
  canvas.onpointerleave=()=>{pointer=null;refresh()};
  new ResizeObserver(refresh).observe(stage);return refresh;
}
