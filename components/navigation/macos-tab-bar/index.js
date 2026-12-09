class BrowserStrip extends HTMLElement {
  connectedCallback() {
    const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    root.innerHTML =
      '<link rel="stylesheet" href="' +
      new URL("./styles.css", import.meta.url) +
      '"><section><header><i></i><i></i><i></i></header><nav aria-label="标签页"><button class="add" aria-label="新增标签">+</button></nav><article><small></small><h2></h2></article></section>';
    const nav = root.querySelector("nav"),
      add = root.querySelector(".add");
    let count = 0;
    const tabs = () => Array.from(nav.querySelectorAll(".tab:not(.closing)"));
    function update() {
      add.disabled = tabs().length >= 7;
    }
    function select(tab) {
      for (const t of tabs()) t.firstChild.ariaPressed = String(t === tab);
      root.querySelector("h2").textContent = tab.firstChild.textContent;
      root.querySelector("small").textContent = "当前标签";
    }
    function create(title) {
      if (tabs().length >= 7) return;
      count++;
      const tab = document.createElement("div");
      tab.className = "tab";
      const label = document.createElement("button"),
        close = document.createElement("button");
      label.textContent = title || "新标签 " + count;
      label.title = label.textContent;
      close.className = "close";
      close.textContent = "×";
      close.ariaLabel = "关闭 " + label.textContent;
      label.onclick = () => select(tab);
      close.onclick = () => {
        const list = tabs(),
          next = list[list.indexOf(tab) + 1] || list[list.indexOf(tab) - 1];
        tab.classList.add("closing");
        tab.inert = true;
        if (label.ariaPressed === "true") {
          if (next) {
            select(next);
            next.firstChild.focus();
          } else {
            root.querySelector("h2").textContent = "暂无标签";
            root.querySelector("small").textContent = "";
            add.focus();
          }
        }
        setTimeout(() => tab.remove(), 220);
        update();
      };
      tab.append(label, close);
      nav.insertBefore(tab, add);
      select(tab);
      update();
    }
    for (const title of ["起始页", "设计文档", "收件箱"]) create(title);
    select(tabs()[1]);
    add.onclick = () => create();
  }
}
customElements.define("browser-strip", BrowserStrip);
