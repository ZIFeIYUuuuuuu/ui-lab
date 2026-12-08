export function mount(root){
  const card=document.createElement('article')
  root.append(card)
  const titles=['钱包设置','备份私钥','清除本地会话','安全选项']
  const descriptions=['','私钥可以完全控制钱包。请在私密环境中离线备份，避免截图或分享。','清除后需重新连接钱包。链上资产保持安全。','锁定闲置的钱包，以保护此设备上的访问权限。']
  let current,height=0,target=0,velocity=0,frame=0,last=0,locked=true,feedback=''
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  function step(time){
    const dt=Math.min((time-last)/1000,.024)
    last=time
    velocity+=((target-height)*420-velocity*37)*dt
    height+=velocity*dt
    if(reduce.matches||Math.abs(height-target)+Math.abs(velocity)<.25){height=target;velocity=0;frame=0}
    else frame=requestAnimationFrame(step)
    card.style.height=height+'px'
  }
  const observer=new ResizeObserver(()=>{
    target=current.offsetHeight
    if(!height){height=target;card.style.height=height+'px'}
    else if(!frame){last=performance.now();frame=requestAnimationFrame(step)}
  })
  function show(id,focus=false){
    const old=current
    if(old){observer.unobserve(old);old.inert=true;Object.assign(old.style,{position:'absolute',inset:'0 auto auto 0'});old.animate([{opacity:1},{opacity:0}],{duration:reduce.matches?0:110,fill:'forwards'}).finished.then(()=>old.remove())}
    current=document.createElement('section')
    current.dataset.view=id
    current.innerHTML=(id?'<button class="back">‹ 返回设置</button>':'')+'<h2>'+titles[id]+'</h2><p>'+(descriptions[id]||feedback)+'</p>'
    card.append(current)
    function action(label,fn,cls=''){const b=document.createElement('button');b.innerHTML=label;b.className=cls;b.onclick=fn;current.append(b)}
    if(id===0)titles.slice(1).forEach((title,i)=>action('<i aria-hidden="true">'+['⚿','⊖','◇'][i]+'</i>'+title+'<span>›</span>',()=>show(i+1,true)))
    else{
      current.querySelector('.back').onclick=()=>show(0,true)
      if(id===3)action('闲置自动锁定 <span>'+(locked?'已开启':'已关闭')+'</span>',()=>{locked=!locked;show(3,true)})
      else action(id===1?'我已了解':'确认清除',()=>{feedback=id===1?'已确认备份提醒':'演示会话已清除';show(0,true)},id===2?'danger':'')
    }
    current.onkeydown=e=>{if(id&&e.key==='Escape')show(0,true)}
    if(focus)current.querySelector('button').focus({preventScroll:true})
    if(old&&!reduce.matches)current.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:200})
    observer.observe(current)
  }
  show(0)
}
