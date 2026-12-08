export function mount(root){
  const names=['复制','粘贴','收藏','置顶','归档','撤销'],icons=['⧉','▣','☆','↑','▤','↶']
  root.innerHTML='<button class="launch">打开圆盘菜单</button><aside role="status">按住并滑动选择 · M 打开</aside>'
  const launch=root.querySelector('button'),status=root.querySelector('aside')
  let wheel,x,y,index=-1,drag=null,lastAction='',history=[]
  const point=(angle,r)=>[90+Math.cos(angle)*r,90+Math.sin(angle)*r]
  function select(i){
    index=i
    wheel.querySelectorAll('g').forEach((g,k)=>{
      const a=k*Math.PI/3-Math.PI/2
      g.classList.toggle('active',i===k)
      g.style.transform=i===k?'translate('+Math.cos(a)*3+'px,'+Math.sin(a)*3+'px)':''
    })
    wheel.querySelector('.label').textContent=names[i]||'选择'
    wheel.setAttribute('aria-label',names[i]||'方向键选择，回车执行')
  }
  function close(execute){
    if(execute&&index>=0){const name=names[index];if(index===5)lastAction=history.pop()||'';else{history.push(lastAction);lastAction=name}status.textContent='已'+name+(index===5&&lastAction?' · '+lastAction:'');root.dispatchEvent(new CustomEvent('radial-action',{detail:name,bubbles:true}))}
    wheel?.remove();wheel=null;drag=null;index=-1;launch.style.visibility='';launch.focus({preventScroll:true})
  }
  function open(cx,cy){
    wheel?.remove()
    const b=root.getBoundingClientRect()
    x=Math.max(92,Math.min(b.width-92,cx-b.left));y=Math.max(92,Math.min(b.height-92,cy-b.top))
    launch.style.visibility='hidden'
    wheel=document.createElementNS('http://www.w3.org/2000/svg','svg');wheel.setAttribute('class','wheel');wheel.setAttribute('viewBox','0 0 180 180');wheel.setAttribute('tabindex','-1')
    wheel.innerHTML=names.map((name,i)=>{
      const a=i*Math.PI/3-Math.PI/2,l=a-Math.PI/6,r=a+Math.PI/6,[tx,ty]=point(a,59)
      return '<g><path d="M'+point(l,84)+' A84 84 0 0 1 '+point(r,84)+' L'+point(r,33)+' A33 33 0 0 0 '+point(l,33)+' Z"/><text x="'+tx+'" y="'+ty+'">'+icons[i]+'</text></g>'
    }).join('')+'<circle cx="90" cy="90" r="29"/><text class="label" x="90" y="90"></text>'
    Object.assign(wheel.style,{left:x+'px',top:y+'px'});root.append(wheel);wheel.focus();select(-1)
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)wheel.animate([{scale:'.88',opacity:0},{scale:'1',opacity:1}],{duration:150})
  }
  function track(e){const b=root.getBoundingClientRect(),dx=e.clientX-b.left-x,dy=e.clientY-b.top-y;select(Math.hypot(dx,dy)<31?-1:(Math.round((Math.atan2(dy,dx)+Math.PI/2)/(Math.PI/3))+6)%6)}
  launch.onclick=()=>{const b=root.getBoundingClientRect();open(b.left+b.width/2,b.top+b.height/2)}
  root.oncontextmenu=e=>{e.preventDefault();open(e.clientX,e.clientY);drag=null}
  root.onpointerdown=e=>{if(e.target===launch||e.button!==0)return;if(!wheel)open(e.clientX,e.clientY);drag=e.pointerId;root.setPointerCapture(drag);track(e)}
  root.onpointermove=e=>{if(wheel)track(e)}
  root.onpointerup=e=>{if(wheel&&drag===e.pointerId){track(e);close(true)}}
  root.onpointercancel=()=>{if(wheel)close(false)}
  document.addEventListener('keydown',e=>{
    if(!wheel&&e.key.toLowerCase()==='m'){launch.click();return}
    if(!wheel)return
    if(e.key==='Escape'||e.key==='Tab'){close(false);return}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();close(true);return}
    if(e.key.startsWith('Arrow')){e.preventDefault();select((index+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+6)%6)}
  })
}
