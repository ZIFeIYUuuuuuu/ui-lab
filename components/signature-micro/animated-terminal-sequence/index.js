export function mount(root) {
  root.innerHTML = '<div class="bar"><span class="dots">●</span>Terminal · zsh<button>↻ 重播</button></div><div class="shell"><div><b>❯ </b><span></span></div><div class="log"></div></div>'
  const command = 'pnpm ui-lab add liquid-dock'
  const lines = ['解析组件清单','安装 liquid-dock','同步设计变量','就绪 · liquid-dock']
  let timer
  function replay() {
    clearTimeout(timer)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const log = root.querySelector('.log')
    log.replaceChildren()
    let step = reduced ? command.length + lines.length : 0
    function tick() {
      root.querySelector('.shell span').textContent = command.slice(0,step)
      log.innerHTML = lines.slice(0,Math.max(0,step-command.length)).map(line => '<div><b>✓</b> '+line+'</div>').join('')
      if (step++ < command.length + lines.length) timer = setTimeout(tick, step <= command.length ? 43 + Math.random()*45 : 330)
    }
    tick()
  }
  root.querySelector('button').onclick = replay
  replay()
  return () => clearTimeout(timer)
}
