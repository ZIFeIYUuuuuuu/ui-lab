class Component extends HTMLElement {
  connectedCallback() {
    const root = this.shadowRoot || this.attachShadow({ mode: "open" });
    root.innerHTML = `<link rel="stylesheet" href="${new URL("./styles.css", import.meta.url)}"><article><small>FIELDNOTES / ISLAND JOURNAL</small><h1>岛屿观察手记</h1><div class="track"><i></i></div><div class="reader"><nav aria-label="章节"><button>01 靠岸</button><button>02 穿林</button><button>03 离岛</button></nav><div class="scroll" tabindex="0"><section><small>CHAPTER 01</small><h2>靠岸</h2><p>清晨退潮，渡船靠上石阶。沿岸的盐痕留下昨夜水位，渔网在第一阵风里慢慢舒展开。</p></section><section><small>CHAPTER 02</small><h2>穿林</h2><p>穿过防风林，海声逐渐被枝叶遮住。林间小路沿山脊折返，每个转弯都露出一小片海面。</p></section><section><small>CHAPTER 03</small><h2>离岛</h2><p>傍晚的船从背风处出港。灯塔先于村落消失，最后只剩海平线上一条淡灰色的线。</p></section></div></div></article>`;
    const reader = root.querySelector(".scroll");
    const sections = [...reader.children],
      links = [...root.querySelectorAll("nav button")];
    function update() {
      const current =
        sections.filter((s) => s.offsetTop <= reader.scrollTop + 1).length - 1;
      links.forEach((b, i) => b.setAttribute("aria-current", i === current));
      root.querySelector("i").style.transform =
        "scaleX(" +
        reader.scrollTop /
          Math.max(1, reader.scrollHeight - reader.clientHeight) +
        ")";
    }
    links.forEach(
      (b, i) =>
        (b.onclick = () =>
          reader.scrollTo({
            top: sections[i].offsetTop,
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
          })),
    );
    reader.onscroll = update;
    root.querySelector("link").onload = update;
    update();
  }
  disconnectedCallback() {
    this.cleanup?.();
  }
}
customElements.define("sticky-chapter-progress", Component);
