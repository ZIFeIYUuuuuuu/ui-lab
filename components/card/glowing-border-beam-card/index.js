export function mount(root) {
  root.innerHTML = `<article class="beam"><div class="prism" aria-hidden="true">◇</div><h2>边缘光谱</h2><p>为卡片边缘选择一束光。</p><nav aria-label="光束色温"></nav></article>`;
  const card = root.firstElementChild;
  for (const [index, label] of ['冷银', '琥珀', '极光'].entries()) {
    const button = document.createElement('button');
    button.textContent = label;
    card.querySelector('nav').append(button);
    button.onclick = () => {
      card.dataset.tone = index;
      for (const option of card.querySelectorAll('button')) option.setAttribute('aria-pressed', option === button);
    };
  }
  card.querySelector('button').click();
}
