export function mount(root, initial, suggestions) {
  root.innerHTML =
    '<div class="tag-field"><input aria-label="新标签" placeholder="输入标签…"></div><div class="suggestions"></div><small role="status"></small>';
  const field = root.firstChild,
    input = field.firstChild,
    status = root.lastChild;
  function add(raw) {
    const name = raw.trim();
    if (!name) return;
    const existing = [...field.querySelectorAll("button")].find(
      (b) => b.dataset.tag.toLowerCase() === name.toLowerCase(),
    );
    if (existing) {
      status.textContent = "已添加此标签";
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        existing.animate(
          [
            { transform: "translateX(-3px)" },
            { transform: "translateX(3px)" },
            { transform: "none" },
          ],
          180,
        );
      return;
    }
    const chip = document.createElement("button");
    chip.dataset.tag = name;
    chip.textContent = name + " ×";
    chip.setAttribute("aria-label", "删除 " + name);
    chip.onclick = () => {
      chip.remove();
      input.focus();
      status.textContent = "已删除 " + name;
    };
    field.insertBefore(chip, input);
    status.textContent = "";
  }
  initial.forEach(add);
  input.onkeydown = (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (["Enter", ",", "，"].includes(e.key)) {
      e.preventDefault();
      add(input.value);
      input.value = "";
    }
    if (e.key === "Backspace" && !input.value)
      input.previousElementSibling?.click();
  };
  function splitInput() {
    const parts = input.value.split(/[,，]/);
    input.value = parts.pop();
    parts.forEach(add);
  }
  input.oninput = (e) => {
    if (!e.isComposing) splitInput();
  };
  input.oncompositionend = splitInput;
  suggestions.forEach((name) => {
    const b = document.createElement("button");
    b.textContent = "+ " + name;
    b.onclick = () => {
      add(name);
      input.focus();
    };
    root.children[1].append(b);
  });
}
