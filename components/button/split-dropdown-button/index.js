const strategies = [
  ['Create merge commit', '创建合并提交', '保留每次提交，并创建一个合并提交。'],
  ['Squash and merge', '压缩合并 PR', '将分支上的提交压缩为一个提交。'],
  ['Rebase and merge', '变基合并 PR', '依次重放分支提交，保持线性历史。']
]
customElements.define('split-dropdown-button', class extends HTMLElement {
  connectedCallback() {
    this.innerHTML = '<div class="split"><button class="execute"></button><button class="arrow" aria-label="选择合并策略" aria-expanded="false">⌄</button></div><p role="status"></p><div class="options" hidden></div>'
    const [execute, arrow] = this.querySelectorAll('button')
    const menu = this.querySelector('.options')
    const status = this.querySelector('p')
    let selected = 1
    const open = value => {
      menu.hidden = !value
      arrow.setAttribute('aria-expanded', String(value))
      if (value) menu.children[selected].focus()
    }
    const select = index => {
      selected = index
      execute.textContent = strategies[index][1]
      status.textContent = strategies[index][2]
      Array.from(menu.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    }
    strategies.forEach(([name], i) => {
      const button = document.createElement('button')
      button.textContent = name
      button.onclick = () => { select(i); open(false); arrow.focus() }
      menu.append(button)
    })
    arrow.onclick = () => open(menu.hidden)
    this.onfocusout = event => { if (!this.contains(event.relatedTarget)) open(false) }
    this.onkeydown = event => { if (event.key === 'Escape') { open(false); arrow.focus() } }
    execute.onclick = () => {
      this.dispatchEvent(new CustomEvent('merge-request', { bubbles: true, detail: strategies[selected][0] }))
      status.textContent = '已执行 · ' + strategies[selected][1]
    }
    select(selected)
  }
})
