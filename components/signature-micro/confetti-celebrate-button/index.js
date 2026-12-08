export function mount(stage){
  const canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d'),button=stage.querySelector('button');
  const palette=['#a97762','#cdad6b','#748c80','#9e8baf','#6d879b'];
  let pieces=[],frame=0,last=0,feedback;
  function draw(now){
    frame=0;
    const w=stage.clientWidth,h=stage.clientHeight,d=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    const dt=Math.min(.04,(now-last)/1000);last=now;
    pieces=pieces.filter(p=>p.y<h+12);
    for(const p of pieces){
      p.vx*=Math.exp(-1.4*dt);p.vy=p.vy*Math.exp(-.45*dt)+410*dt;
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.phase+=p.spin*dt;
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.phase*.7);ctx.scale(1,Math.cos(p.phase));ctx.fillStyle=p.color;ctx.fillRect(-4,-2,8,4);ctx.restore();
    }
    if(pieces.length)refresh();
  }
  function refresh(){if(!frame)frame=requestAnimationFrame(draw)}
  button.onclick=()=>{
    clearTimeout(feedback);button.textContent='✓　已庆祝';feedback=setTimeout(()=>button.textContent='✦　庆祝一下',850);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    pieces=pieces.slice(-280);
    for(let i=0;i<44;i++){
      const angle=(Math.random()-.5)*2.3,speed=(.55+Math.random()*.45)*Math.sqrt(stage.clientHeight*410);
      pieces.push({x:stage.clientWidth/2,y:stage.clientHeight/2,vx:Math.sin(angle)*speed,vy:-Math.cos(angle)*speed,phase:Math.random()*6,spin:4+Math.random()*9,color:palette[i%palette.length]});
    }
    refresh();
  };
  new ResizeObserver(refresh).observe(stage);return refresh;
}
