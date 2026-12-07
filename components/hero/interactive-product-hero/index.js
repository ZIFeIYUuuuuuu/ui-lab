class Component extends HTMLElement {
  connectedCallback() {
    const root = this.shadowRoot || this.attachShadow({ mode: "open" });
    root.innerHTML = `<link rel="stylesheet" href="${new URL("./styles.css", import.meta.url)}"><article class="hero"><div><small>FOLIO / STUDIO</small><h1>让作品<br>自己说话。</h1><div class="actions"><button class="primary">试试列表</button><button class="reset">恢复网格</button></div></div><section><div class="row"><b>我的作品</b><button class="switch" aria-pressed="false">列表</button></div><div class="works"><div class="art"><span>潮汐</span></div><div class="art"><span>折面</span></div><div class="art"><span>年轮</span></div></div></section></article>`;
    const setList = (active) => {
      root.querySelector(".works").classList.toggle("list", active);
      root.querySelector(".switch").setAttribute("aria-pressed", active);
    };
    root.querySelector(".primary").onclick = () => setList(true);
    root.querySelector(".reset").onclick = () => setList(false);
    root.querySelector(".switch").onclick = (e) =>
      setList(e.target.getAttribute("aria-pressed") !== "true");
  }
  disconnectedCallback() {
    this.cleanup?.();
  }
}
customElements.define("interactive-product-hero", Component);
