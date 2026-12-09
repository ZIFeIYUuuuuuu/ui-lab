const entries = `✨ 闪光 sparkles 物件
🔥 火焰 fire 物件
🎉 庆祝 tada 物件
💡 灵感 bulb 物件
🚀 火箭 rocket 物件
📌 图钉 pushpin 物件
😀 开心 grinning 表情
😂 笑哭 joy 表情
🥹 感动 emotional 表情
😍 喜爱 heart_eyes 表情
🤔 思考 thinking 表情
😎 酷 sunglasses 表情
👍 赞 thumbsup 手势
👏 鼓掌 clap 手势
🙏 感谢 pray 手势
👋 挥手 wave 手势
🤝 握手 handshake 手势
👌 好的 ok_hand 手势`
  .split("\n")
  .map((row) => row.split(" "));
class EmojiPanel extends HTMLElement {
  connectedCallback() {
    const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    root.innerHTML =
      '<link rel="stylesheet" href="' +
      new URL("./styles.css", import.meta.url) +
      '"><section><input class="message" aria-label="输入内容" placeholder="输入消息…"><input type="search" aria-label="搜索表情" placeholder="搜索名称或 :shortcode:"><nav></nav><main></main><footer></footer></section>';
    const [message, search] = root.querySelectorAll("input"),
      grid = root.querySelector("main"),
      footer = root.querySelector("footer");
    let recent = [];
    try {
      recent = JSON.parse(localStorage.getItem("quick-emoji-recent")) || [];
    } catch {}
    if (!Array.isArray(recent)) recent = [];
    let category = "常用";
    function preview(entry) {
      footer.replaceChildren();
      if (!entry) return;
      for (const [tag, value] of [
        ["b", entry[0]],
        ["strong", entry[1]],
        ["code", ":" + entry[2] + ":"],
      ]) {
        const el = document.createElement(tag);
        el.textContent = value;
        footer.append(el);
      }
    }
    function render() {
      const query = search.value.trim().toLowerCase().replaceAll(":", "");
      const list = query
        ? entries.filter((row) => row.join(" ").includes(query))
        : category === "常用"
          ? [
              ...new Set([
                ...recent,
                ...["✨", "👍", "🎉", "😂", "🔥", "🙏", "🚀", "👏"],
              ]),
            ]
              .map((icon) => entries.find((row) => row[0] === icon))
              .filter(Boolean)
          : entries.filter((row) => row[3] === category);
      grid.replaceChildren();
      preview(list[0]);
      if (!list.length) grid.textContent = "没有匹配的表情";
      list.forEach((row) => {
        const b = document.createElement("button");
        b.textContent = row[0];
        b.ariaLabel = row[1];
        b.onfocus = b.onmouseenter = () => preview(row);
        b.onclick = () => {
          message.setRangeText(
            row[0],
            message.selectionStart,
            message.selectionEnd,
            "end",
          );
          recent = [row[0], ...recent.filter((x) => x !== row[0])].slice(0, 8);
          try {
            localStorage.setItem("quick-emoji-recent", JSON.stringify(recent));
          } catch {}
          message.dispatchEvent(
            new Event("input", { bubbles: true, composed: true }),
          );
          render();
          preview(row);
          message.focus();
        };
        grid.append(b);
      });
      for (const b of root.querySelectorAll("nav button"))
        b.ariaPressed = String(!query && category === b.title);
    }
    for (const [icon, name] of [
      ["◷", "常用"],
      ["☺", "表情"],
      ["☞", "手势"],
      ["◇", "物件"],
    ]) {
      const b = document.createElement("button");
      b.textContent = icon + " " + name;
      b.title = name;
      b.onclick = () => {
        category = name;
        search.value = "";
        render();
      };
      root.querySelector("nav").append(b);
    }
    search.oninput = render;
    render();
  }
}
customElements.define("emoji-panel", EmojiPanel);
