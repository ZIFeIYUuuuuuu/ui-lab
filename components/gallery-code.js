const $ = (s) => document.querySelector(s);
let current, staticIndex;
const api = async (id, index) => {
  const params = new URLSearchParams({ id });
  if (index != null) params.set("index", index);
  const res = await fetch("/api/gallery/source?" + params);
  if (!res.ok) throw Error();
  return res.json();
};
async function source(id, index) {
  if (!staticIndex && document.querySelector('script[src*="@vite/client"]')) {
    try {
      return await api(id, index);
    } catch {
      staticIndex = fetch("./gallery-sources.json").then((r) => r.json());
    }
  }
  staticIndex ??= fetch("./gallery-sources.json").then((r) => r.json());
  const data = await staticIndex;
  if (!Object.hasOwn(data, id)) throw Error();
  const row = data[id];
  if (index == null) return row;
  const file = row.files[index];
  if (!/^(components|node_modules)\//.test(file) || file.includes(".."))
    throw Error();
  const response = await fetch("../" + file);
  if (!response.ok) throw Error();
  return { text: await response.text() };
}
async function copy(button, text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    $("dialog").append(area);
    area.value = text;
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    if (!ok) {
      button.textContent = "复制失败";
      return;
    }
  }
  button.textContent = "已复制";
  setTimeout(() => (button.textContent = button.dataset.label), 1400);
}
function highlight(text) {
  const fragment = document.createDocumentFragment();
  for (const line of text.split("\n")) {
    const row = document.createElement("div");
    let end = 0;
    for (const m of line.matchAll(
      /(\/\/.*|\/\*.*?\*\/|<!--.*?-->)|("[^"]*"|'[^']*'|`[^`]*`)|(\b(?:const|function|import|from|export|default|return|class|let|var|async|await|new|if|else|true|false|null|interface|type|extends)\b|<\/?[\w-]+)|([\w-]+(?=[:(=]))/g,
    )) {
      row.append(line.slice(end, m.index));
      const span = document.createElement("span");
      span.className = "syntax-" + m.findIndex((x, i) => i && x !== undefined);
      span.textContent = m[0];
      row.append(span);
      end = m.index + m[0].length;
    }
    row.append(line.slice(end));
    fragment.append(row);
  }
  $("#code").replaceChildren(fragment);
}
export function setupSource(item, mode) {
  const id = item.id,
    token = (current = {});
  const tabs = $("#files"),
    copyFile = $("#copy-file"),
    install = $("#install");
  tabs.replaceChildren();
  install.hidden = true;
  $("#code").textContent = "正在读取源码…";
  copyFile.disabled = true;
  const manifest = source(id)
    .then((row) => {
      if (token !== current) return;
      if (row.dependencies.length) {
        const cmd = "pnpm add " + row.dependencies.join(" ");
        install.hidden = false;
        $("#command").textContent = cmd;
        $("#copy-command").onclick = (e) => copy(e.currentTarget, cmd);
      }
      let active;
      row.files.forEach((file, i) => {
        const button = document.createElement("button");
        button.textContent = file
          .replace("components/" + id + "/", "")
          .replace("components/_shared/", "共享 / ")
          .replace("node_modules/", "依赖 / ");
        button.title = file;
        button.onclick = async () => {
          active?.setAttribute("aria-pressed", "false");
          active = button;
          button.setAttribute("aria-pressed", "true");
          copyFile.disabled = true;
          $("#code").textContent = "正在读取源码…";
          try {
            const { text } = await source(id, i);
            if (token !== current || active !== button) return;
            highlight(text);
            $("#code").scrollTo(0, 0);
            copyFile.disabled = false;
            copyFile.textContent = "复制源码";
            copyFile.onclick = () => copy(copyFile, text);
          } catch {
            if (token === current && active === button)
              $("#code").textContent = "源码读取失败，点击文件重试。";
          }
        };
        tabs.append(button);
      });
    })
    .catch(() => {
      if (token === current) $("#code").textContent = "未找到本地源码索引";
    });
  function display(value) {
    $("dialog").dataset.mode = value;
    for (const b of document.querySelectorAll("[data-view]"))
      b.setAttribute("aria-pressed", String(b.dataset.view === value));
    if (value !== "preview")
      manifest.then(() => {
        if (token === current && !tabs.querySelector("[aria-pressed=true]"))
          tabs.firstChild?.click();
      });
  }
  for (const b of document.querySelectorAll("[data-view]"))
    b.onclick = () => display(b.dataset.view);
  display(mode);
}
$("#wrap").onclick = (e) =>
  e.currentTarget.setAttribute(
    "aria-pressed",
    String($("#code").classList.toggle("wrap")),
  );
$("#numbers").onclick = (e) =>
  e.currentTarget.setAttribute(
    "aria-pressed",
    String(!$("#code").classList.toggle("plain")),
  );
$("#size").onchange = (e) =>
  $("#stage").style.setProperty("--width", e.target.value);
$("#canvas").onclick = () => {
  const stage = $("#stage"),
    frame = stage.querySelector("iframe");
  const theme = stage.dataset.theme === "dark" ? "light" : "dark";
  stage.dataset.theme = theme;
  frame.contentDocument.documentElement.dataset.uiTheme = theme;
  frame.contentWindow.postMessage(
    { type: "ui-lab-theme", theme },
    location.origin,
  );
};
