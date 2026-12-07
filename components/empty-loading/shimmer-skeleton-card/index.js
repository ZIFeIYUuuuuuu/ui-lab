export function mount(root) {
  root.classList.add("shimmer-skeleton-card");
  root.innerHTML = `<article><div class="cover"></div><div><small>摄影集 · 上海</small><h2>城市的折面</h2><p>建筑与光影 / 18 张作品</p></div></article><footer><button>加载中</button><button>已就绪</button><button>重新加载</button></footer>`;

  let timer;
  const card = root.querySelector("article"),
    buttons = [...root.querySelectorAll("button")];
  function ready(value) {
    card.setAttribute("aria-busy", String(!value));
    card
      .querySelector("div:last-child")
      .setAttribute("aria-hidden", String(!value));
    buttons
      .slice(0, 2)
      .forEach((b, i) =>
        b.setAttribute("aria-pressed", String(i === Number(value))),
      );
  }
  buttons.forEach(
    (button, i) =>
      (button.onclick = () => {
        clearTimeout(timer);
        ready(i === 1);
        if (i === 2) timer = setTimeout(() => ready(true), 1100);
      }),
  );
  ready(false);
}
