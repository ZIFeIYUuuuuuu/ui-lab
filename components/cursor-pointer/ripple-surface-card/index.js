export function mount(root) {
  root.innerHTML = `<section class="surfaces"><button><i aria-hidden="true">○</i><b>白瓷</b></button><button><i aria-hidden="true">◑</i><b>雾银</b></button><button><i aria-hidden="true">●</i><b>石墨</b></button></section>`;
  for (const button of root.querySelectorAll('button')) {
    function ripple(x, y) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const size = 2 * Math.hypot(Math.max(x, button.clientWidth - x), Math.max(y, button.clientHeight - y));
      const wave = document.createElement('span');
      wave.className = 'wave';
      Object.assign(wave.style, {width: size+'px', height: size+'px', left: x-size/2+'px', top: y-size/2+'px'});
      wave.onanimationend = wave.onanimationcancel = () => wave.remove();
      button.append(wave);
    }
    button.onpointerdown = event => {
      if (event.button !== 0) return;
      const rect = button.getBoundingClientRect();
      ripple(event.clientX - rect.left - button.clientLeft, event.clientY - rect.top - button.clientTop);
    };
    button.onclick = event => {
      if (!event.detail) ripple(button.clientWidth/2, button.clientHeight/2);
    };
  }
}
