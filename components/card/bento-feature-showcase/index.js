export function mount(root) {
  root.classList.add("bento");
  root.innerHTML =
    '<article><small>PERFORMANCE</small><h2>响应延迟</h2><strong>12<em>ms</em></strong><svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 48l18-4 14 3 16-15 12 6 18-20 13 9 16-6 12 4 15-13 15 6 18-12 33-3" fill="none" stroke="#b7ef9c" stroke-width="3"/></svg></article><section><small>COMMAND</small><h2>命令面板</h2><kbd>⌘ K</kbd></section><button type="button" aria-pressed="false"><small>APPEARANCE</small><h2>浅色主题</h2><i></i></button>';
  const button = root.querySelector("button");
  button.onclick = () => {
    const dark = root.classList.toggle("night");
    button.setAttribute("aria-pressed", dark);
    button.querySelector("h2").textContent = dark ? "深色主题" : "浅色主题";
  };
}
