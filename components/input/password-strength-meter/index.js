export function mount(root) {
  const input = root.querySelector('input')
  const toggle = root.querySelector('button')
  function update() {
    const value = input.value
    const checks = [[...value].length >= 8, /[A-Z]/.test(value) && /[a-z]/.test(value), /\d/.test(value), /[\p{P}\p{S}]/u.test(value)]
    const score = checks.filter(Boolean).length
    const rank = value ? Math.max(1, score) : 0
    root.querySelector('small').textContent = ['待输入','弱','中','良','强'][rank]
    root.querySelectorAll('.rules span').forEach((rule,i) => rule.classList.toggle('met',checks[i]))
    root.querySelectorAll('i').forEach((bar,i) => bar.style.background = i < rank ? ['','#bb6359','#c69744','#719867','#337a58'][rank] : '')
  }
  input.oninput = update
  toggle.onclick = () => {
    input.type = input.type === 'password' ? 'text' : 'password'
    toggle.textContent = input.type === 'text' ? '隐藏' : '显示'
    toggle.setAttribute('aria-label',toggle.textContent + '密码')
  }
  update()
}
