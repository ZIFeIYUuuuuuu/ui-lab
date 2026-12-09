class KeyDisplay extends HTMLElement {
  connectedCallback() {
    const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    root.innerHTML =
      '<link rel="stylesheet" href="' +
      new URL("./styles.css", import.meta.url) +
      '"><section><header><i></i> 按键监听中</header><main></main><aside></aside><footer></footer></section>';
    const main = root.querySelector("main"),
      history = root.querySelector("aside");
    const presets = [
      ["⌘", "K"],
      ["Alt", "A"],
      ["Shift", "P"],
    ];
    const show = (keys, record = true) => {
      if (record && main.children.length) {
        const item = document.createElement("span");
        item.textContent = Array.from(main.children, (k) => k.textContent).join(
          " + ",
        );
        history.prepend(item);
        if (history.children.length > 3) history.lastChild.remove();
        setTimeout(() => item.remove(), 3600);
      }
      main.replaceChildren(
        ...keys.map((key) => {
          const cap = document.createElement("kbd");
          cap.textContent = key;
          return cap;
        }),
      );
    };
    presets.forEach((keys) => {
      const b = document.createElement("button");
      b.textContent = keys.join(" + ");
      b.onclick = () => show(keys);
      root.querySelector("footer").append(b);
    });
    show(presets[0], false);
    this.listen = (e) => {
      if (
        e.repeat ||
        e.isComposing ||
        ["Meta", "Alt", "Shift", "Control", "Tab"].includes(e.key)
      )
        return;
      if (e.key === "Enter" && root.activeElement?.tagName === "BUTTON") return;
      if ((e.metaKey || e.ctrlKey) && e.code === "KeyK") e.preventDefault();
      show(
        [
          e.ctrlKey && "Ctrl",
          e.altKey && "Alt",
          e.shiftKey && "Shift",
          e.metaKey && "⌘",
          e.altKey && /^Key[A-Z]$/.test(e.code)
            ? e.code.slice(3)
            : e.key === " "
              ? "Space"
              : e.key.length === 1
                ? e.key.toUpperCase()
                : e.key,
        ].filter(Boolean),
      );
    };
    window.addEventListener("keydown", this.listen);
  }
  disconnectedCallback() {
    window.removeEventListener("keydown", this.listen);
  }
}
customElements.define("key-display", KeyDisplay);
