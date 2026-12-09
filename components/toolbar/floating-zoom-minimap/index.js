export function mount(root){
  const nodes=[[90,140,'用户访谈'],[380,140,'需求归档'],[680,70,'交互原型'],[680,290,'视觉设计'],[970,180,'版本评审'],[380,490,'用户反馈'],[970,560,'迭代计划']];
  const links=[[0,1],[1,2],[1,3],[2,4],[3,4],[5,3],[5,6]];
  const paths=links.map(([a,b])=>{
    const [x,y]=nodes[a],[u,v]=nodes[b],mid=(x+158+u)/2;
    return `<path d="M${x+158} ${y+34} C${mid} ${y+34},${mid} ${v+34},${u} ${v+34}" fill="none" stroke="#93ab98" stroke-width="2"/>`;
  }).join('');
  root.innerHTML=`<header><b>◈　Atlas</b> / 发布流程<small>拖动画布或鸟瞰图</small></header><div class="canvas" tabindex="0" aria-label="流程画布"><div class="world"><svg width="1400" height="850">${paths}</svg>${nodes.map(([x,y,t],i)=>`<div class="node" style="left:${x}px;top:${y}px"><small>●　STEP　0${i+1}</small><b>${t}</b></div>`).join('')}</div></div><div class="map"><svg viewBox="0 0 1400 850" aria-label="画布鸟瞰导航">${paths}${nodes.map(([x,y])=>`<rect x="${x}" y="${y}" width="158" height="68" rx="10" fill="#96ab9b"/>`).join('')}<rect class="viewport" rx="12"/></svg></div>`;
  const canvas=root.querySelector('.canvas'),map=root.querySelector('.map svg'),frame=map.lastElementChild;
  function sync(){for(const [key,value] of Object.entries({x:canvas.scrollLeft,y:canvas.scrollTop,width:canvas.clientWidth,height:canvas.clientHeight}))frame.setAttribute(key,value)}
  canvas.onscroll=sync;
  function drag(surface,isMap){
    let anchor;
    function point(e){const r=surface.getBoundingClientRect();return isMap?[(e.clientX-r.left)*1400/r.width,(e.clientY-r.top)*850/r.height]:[e.clientX,e.clientY]}
    surface.onpointerdown=e=>{
      if(e.button!==0)return;
      const [x,y]=point(e);
      if(isMap && e.target!==frame)canvas.scrollTo(x-canvas.clientWidth/2,y-canvas.clientHeight/2);
      anchor=[x,y,canvas.scrollLeft,canvas.scrollTop];surface.setPointerCapture(e.pointerId);e.preventDefault();canvas.focus({preventScroll:true});sync();
    };
    surface.onpointermove=e=>{if(!anchor)return;const [x,y]=point(e),sign=isMap?1:-1;canvas.scrollTo(anchor[2]+sign*(x-anchor[0]),anchor[3]+sign*(y-anchor[1]));sync()};
    surface.onlostpointercapture=()=>{anchor=null};
  }
  drag(map,true);drag(canvas,false);canvas.scrollTo(45,60);sync();
  const observer=new ResizeObserver(sync);observer.observe(canvas);return ()=>observer.disconnect();
}
