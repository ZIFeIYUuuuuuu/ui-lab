export function mount(root) {
  root.innerHTML = '<div class="bar">动态通知<button>推送新动态</button><button>暂停自动</button></div><div class="feed"></div>'
  const events = [['↗','预览部署已上线','#dfefe6'],['⌘','组件更新已合并','#e5e7fa'],['✓','构建检查已通过','#e1eef6'],['✦','新版本已发布','#f4e8da']]
  const feed = root.querySelector('.feed')
  let sequence = 0
  function push(animate = true) {
    const [icon,title,tint] = events[sequence++ % events.length]
    const row = document.createElement('div')
    row.className = 'event'
    row.style.setProperty('--tint',tint)
    row.innerHTML = '<i>'+icon+'</i><strong>'+title+'</strong><small>'+new Date().toLocaleTimeString('zh-CN',{hour12:false})+'</small>'
    feed.prepend(row)
    if (feed.children.length > 3) feed.lastChild.remove()
    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      row.animate([{opacity:0,transform:'translateY(-12px) scale(.93)'},{opacity:1,transform:'scale(1.012)',offset:.76},{transform:'scale(1)'}],380)
      Array.from(feed.children).slice(1).forEach(item=>item.animate([{transform:'translateY(-54px)'},{transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.85,.25,1)'}))
    }
  }
  for (let i=0;i<3;i++) push(false)
  const [add,pause] = root.querySelectorAll('button')
  let timer = setInterval(push,3200)
  add.onclick = () => push()
  pause.onclick = () => {
    if (timer) {clearInterval(timer);timer=null} else timer=setInterval(push,3200)
    pause.textContent = timer ? '暂停自动' : '继续自动'
  }
  return () => clearInterval(timer)
}
