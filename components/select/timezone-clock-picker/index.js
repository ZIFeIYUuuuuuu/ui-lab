const cities = [
  ['上海','Asia/Shanghai','shanghai'],
  ['伦敦','Europe/London','london'],
  ['旧金山','America/Los_Angeles','san francisco'],
  ['东京','Asia/Tokyo','tokyo']
]
export function mount(root) {
  const input = root.querySelector('input')
  const list = root.querySelector('[role=listbox]')
  let selected = cities[0], visible = cities, active = 0
  const clock = (zone,options) => new Intl.DateTimeFormat('en-GB',{timeZone:zone,...options})
  function choose(city) {
    selected = city
    input.value = ''
    visible = cities
    active = cities.indexOf(city)
    render()
  }
  function render() {
    const now = new Date()
    root.querySelector('strong').textContent = selected[0]
    root.querySelector('small').textContent = clock(selected[1],{timeZoneName:'longOffset'}).formatToParts(now).find(p => p.type === 'timeZoneName').value.replace('GMT','UTC')
    list.replaceChildren()
    visible.forEach((city,i) => {
      const row = document.createElement('div')
      row.id = 'city-' + i
      row.setAttribute('role','option')
      row.setAttribute('aria-selected',String(city === selected))
      row.classList.toggle('active',i === active)
      row.textContent = city[0]
      const time = document.createElement('time')
      const reading = clock(city[1],{hour:'2-digit',minute:'2-digit'}).format(now)
      const hour = Number(reading.slice(0,2))
      time.textContent = reading + (hour >= 6 && hour < 18 ? ' ☀' : ' ☾')
      row.append(time)
      row.onclick = () => choose(city)
      list.append(row)
    })
    if (visible.length) input.setAttribute('aria-activedescendant','city-' + active)
    else { input.removeAttribute('aria-activedescendant'); list.textContent = '未找到匹配城市' }
  }
  input.oninput = () => {
    visible = cities.filter(city => {
      let haystack = city.join(' ').toLowerCase()
      return [...input.value.trim().toLowerCase()].every(char => {
        const pos = haystack.indexOf(char)
        haystack = haystack.slice(pos + 1)
        return pos >= 0
      })
    })
    active = 0
    render()
  }
  input.onkeydown = event => {
    if (event.isComposing || !visible.length) return
    if (event.key === 'Enter') choose(visible[active])
    if (!['ArrowDown','ArrowUp'].includes(event.key)) return
    event.preventDefault()
    active = (active + (event.key === 'ArrowDown' ? 1 : -1) + visible.length) % visible.length
    render()
  }
  render()
  const timer = setInterval(() => root.isConnected ? render() : clearInterval(timer),1000)
  return () => clearInterval(timer)
}
