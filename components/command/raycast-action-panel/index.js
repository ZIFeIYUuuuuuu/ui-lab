export function mount(root) {
  root.classList.add("ray");
  root.innerHTML =
    '<input aria-label="搜索文件" placeholder="搜索文件…"><div class="rows"></div><footer><span role="status">文件搜索</span><button aria-expanded="false">Actions <kbd>⌘ K</kbd></button></footer>';
  const search = root.firstChild,
    rows = search.nextSibling,
    footer = root.lastChild,
    toggle = footer.lastChild,
    status = footer.firstChild;
  const files = ["设计交付.md", "交互说明.md", "发布清单.md"].map(
    (name, i) => ({
      name,
      path: "Documents/" + name,
      content: [
        "交付前核对组件尺寸、间距与色彩。",
        "方向键切换选择，回车执行当前动作。",
        "检查键盘焦点和小屏布局。",
      ][i],
      pinned: false,
    }),
  );
  let current = 0,
    menu = null,
    active = 0;
  const visible = () => files.filter((f) => f.name.includes(search.value));
  function render() {
    const list = visible();
    current = Math.max(0, Math.min(current, list.length - 1));
    toggle.disabled = !list.length;
    rows.replaceChildren(
      ...list.map((file, i) => {
        const button = document.createElement("button");
        button.innerHTML =
          "<b>▤</b>" +
          file.name +
          "<small>" +
          (file.pinned ? "已置顶" : "Markdown") +
          "</small>";
        button.setAttribute("aria-current", i === current);
        button.onclick = () => {
          close();
          current = i;
          render();
          search.focus();
        };
        return button;
      }),
    );
  }
  function close() {
    const closing = menu;
    menu = null;
    closing?.remove();
    toggle.setAttribute("aria-expanded", "false");
  }
  const actions = ["打开", "复制路径", "置顶", "移至废纸篓"],
    keys = ["↵", "⌘ ⇧ C", "⌘ ⇧ P", "⌘ ⌫"];
  async function run(index) {
    const file = visible()[current];
    if (!file) return;
    close();
    root.querySelector("pre")?.remove();
    search.focus();
    if (index === 0) {
      const preview = document.createElement("pre");
      preview.textContent = file.name + "\n" + file.content;
      rows.after(preview);
      rows.hidden = true;
      const back = document.createElement("button");
      back.textContent = "返回列表";
      preview.append(back);
      back.onclick = () => {
        preview.remove();
        rows.hidden = false;
        search.focus();
      };
      back.focus();
    }
    if (index === 1) {
      try {
        await navigator.clipboard.writeText(file.path);
        status.textContent = "已复制路径";
      } catch {
        status.textContent = "复制失败";
      }
    }
    if (index === 2) {
      file.pinned = !file.pinned;
      files.sort((a, b) => b.pinned - a.pinned);
      current = visible().indexOf(file);
    }
    if (index === 3) {
      files.splice(files.indexOf(file), 1);
      status.textContent = "已移至废纸篓";
    }
    render();
  }
  function paint() {
    const input = menu.firstChild,
      items = actions.map((a, i) =>
        i === 2 && visible()[current]?.pinned ? "取消置顶" : a,
      );
    menu.lastChild.replaceChildren(
      ...items.flatMap((name, i) => {
        if (!name.includes(input.value)) return [];
        const b = document.createElement("button");
        b.textContent = name;
        const k = document.createElement("kbd");
        k.textContent = keys[i];
        b.append(k);
        b.onclick = () => run(i);
        return [b];
      }),
    );
    const buttons = menu.querySelectorAll("button");
    active = Math.max(0, Math.min(active, buttons.length - 1));
    buttons.forEach((b, i) => b.setAttribute("aria-current", i === active));
  }
  function open() {
    if (menu) {
      close();
      search.focus();
      return;
    }
    if (toggle.disabled) return;
    root.querySelector("pre")?.remove();
    rows.hidden = false;
    menu = document.createElement("aside");
    menu.innerHTML =
      '<input aria-label="搜索动作" placeholder="搜索动作…"><div></div>';
    root.append(menu);
    toggle.setAttribute("aria-expanded", "true");
    active = 0;
    paint();
    menu.firstChild.focus();
    menu.firstChild.oninput = () => {
      active = 0;
      paint();
    };
  }
  toggle.onclick = open;
  search.oninput = () => {
    close();
    current = 0;
    render();
  };
  root.ownerDocument.addEventListener("keydown", (e) => {
    if (!root.isConnected) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      open();
      return;
    }
    if (!root.contains(document.activeElement)) return;
    if (e.key === "Escape") {
      close();
      root.querySelector("pre")?.remove();
      rows.hidden = false;
      search.focus();
      return;
    }
    if (e.metaKey || e.ctrlKey) {
      const i = e.shiftKey
        ? { c: 1, p: 2 }[e.key.toLowerCase()]
        : e.key === "Backspace"
          ? 3
          : undefined;
      if (i) {
        e.preventDefault();
        run(i);
      }
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const d = e.key === "ArrowDown" ? 1 : -1;
      if (menu) {
        active += d;
        paint();
      } else {
        current += d;
        render();
      }
    }
    if (e.key === "Enter" && e.target.tagName !== "BUTTON") {
      e.preventDefault();
      if (menu) menu.querySelector("[aria-current=true]")?.click();
      else run(0);
    }
  });
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget)) close();
  });
  render();
  search.focus({ preventScroll: true });
}
