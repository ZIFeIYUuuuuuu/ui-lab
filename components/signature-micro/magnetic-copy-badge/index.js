const root = document.querySelector('main')
const button = root.querySelector('button')
const params = new URLSearchParams(location.search)
document.body.dataset.preview = params.get('preview') || (params.has('embed') ? 'embed' : 'full')
const command = button.querySelector('code').textContent
const status = root.querySelector('output')
let timer
button.onclick = async () => {
  try {
    await navigator.clipboard.writeText(command)
  } catch {
    const field = document.createElement('textarea')
    field.value = command
    root.append(field)
    field.select()
    const copied = document.execCommand('copy')
    field.remove()
    button.focus()
    if (!copied) {
      status.textContent = '请选择命令文字并手动复制'
      const range = document.createRange()
      range.selectNodeContents(button.querySelector('code'))
      getSelection().removeAllRanges()
      getSelection().addRange(range)
      return
    }
  }
  button.classList.add('on')
  status.textContent = '已复制'
  status.style.clipPath = 'inset(50%)'
  clearTimeout(timer)
  timer = setTimeout(() => {
    button.classList.remove('on')
    status.textContent = ''
    status.style.clipPath = ''
  }, 2000)
}
button.onpointermove = event => {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = button.getBoundingClientRect()
  button.style.transform = `translate(${(event.clientX-box.left-box.width/2)*.025}px,${(event.clientY-box.top-box.height/2)*.08}px)`
}
button.onpointerleave = () => button.style.transform = '' 
