document.querySelector('#root').innerHTML = `
  <div id="demo">
    <button aria-label="Encrypt data">
      <div>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <rect x="3" y="11" width="18" height="11" rx="2"/>
          <path d="M7 11v-4a5 5 0 0 1 10 0v4"/>
        </svg>
        <span>Encrypt data</span>
      </div>
      <span class="scan"></span>
    </button>
  </div>`
const button = document.querySelector('button')
const label = button.querySelector('span')
const original = label.textContent
const symbols = '!@#$%^&*():{};|,.<>/?'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let timer
function stop() {
  clearInterval(timer)
  label.textContent = original
}
function scramble() {
  stop()
  if (reduced.matches) return
  let frame = 0
  timer = setInterval(() => {
    label.textContent = [...original].map((letter, i) =>
      i < frame / 2 ? letter : symbols[Math.floor(Math.random() * symbols.length)]
    ).join('')
    if (++frame > original.length * 2) stop()
  }, 50)
}
button.onpointerenter = button.onfocus = scramble
button.onpointerleave = button.onblur = stop
reduced.onchange = stop
