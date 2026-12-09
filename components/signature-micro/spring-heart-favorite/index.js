export function mount(root) {
  root.innerHTML = `<section class="favorite"><button aria-label="收藏" aria-pressed="false"><svg viewBox="0 0 48 48"><path d="M24 40C20 36 5 27 5 16C5 5 18 3 24 13C30 3 43 5 43 16C43 27 28 36 24 40Z"/></svg></button><output>收藏</output></section>`;
  const button = root.querySelector('button');
  button.onclick = () => {
    const saved = button.getAttribute('aria-pressed') === 'false';
    button.setAttribute('aria-pressed', String(saved));
    root.querySelector('output').value = saved ? '已收藏' : '收藏';
  };
}
