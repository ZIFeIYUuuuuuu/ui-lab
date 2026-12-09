export function mount(root, endDate = new Date()) {
  root.classList.add('control','uptime')
  root.innerHTML = '<header><h2><i></i>所有系统运行正常 · 99.98%</h2></header><div class="bars"></div><div class="line"><small>30 天前</small><small>今天</small></div><footer></footer>'
  const footer = root.querySelector('footer')
  for (let i = 0; i < 30; i++) {
    const date = new Date(endDate)
    date.setDate(date.getDate() - 29 + i)
    const day = date.toLocaleDateString('zh-CN',{month:'short',day:'numeric'})
    const [rate,event,type] = i === 9 ? ['99.86%','轻微延迟','slow'] : i === 21 ? ['99.54%','短暂维护','maintenance'] : ['100%','运行正常','healthy']
    const button = document.createElement('button')
    button.className = type
    button.setAttribute('aria-label',[day,rate,event].join('，'))
    const show = () => {
      root.querySelector('.active')?.classList.remove('active')
      button.classList.add('active')
      footer.textContent = day + '　·　' + event
      const output = document.createElement('b')
      output.textContent = rate
      footer.append(output)
    }
    for (const e of ['pointerenter','focus','click']) button.addEventListener(e,show)
    root.querySelector('.bars').append(button)
    if (i === 29) show()
  }
}
