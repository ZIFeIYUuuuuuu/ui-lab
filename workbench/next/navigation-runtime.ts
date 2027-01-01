function taskSearch(
  root: HTMLElement,
  triggers: () => HTMLElement[],
  play: MotionPlayer,
  signal: AbortSignal,
  width: number,
) {
  const holder = document.createElement("aside");
  holder.dataset.uilOwned = "true";
  holder.style.cssText =
    "display:flex;justify-content:flex-start;align-self:center;width:100%;max-width:" +
    width +
    "px;order:-1;min-width:0";
  const shadow = holder.attachShadow({ mode: "open" });
  shadow.innerHTML = `<style>
  *{box-sizing:border-box}div{border:1px solid #b3d7c8;background:white;display:flex;align-items:center;border-radius:20px;height:36px;overflow:hidden;color:#125746;min-width:0}div:focus-within{box-shadow:0 0 0 2px #2f967e3d}button,input{background:none;border:none;font:500 13px system-ui;color:inherit;line-height:32px;padding:0 12px}button{cursor:pointer;white-space:nowrap;display:flex;align-items:center;gap:6px}input{width:100%;min-width:0;padding:0 4px;outline:none}output{font:12px system-ui;padding:0 10px;white-space:nowrap}button:focus-visible{outline:2px solid #14886b;outline-offset:-3px;border-radius:18px}button[aria-expanded=true] span{display:none}button[aria-expanded=true] svg{display:none}button[aria-expanded=false] b{display:none}
  </style><div><button type="button" aria-expanded="false" aria-label="查找快捷任务"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="8" r="6"/><path d="M13 13l5 5"/></svg><span>查找任务</span><b>←</b></button><input type="search" autocomplete="off" aria-label="搜索快捷任务" placeholder="输入关键词" hidden><output hidden></output></div>`;
  const box = shadow.querySelector("div")!,
    button = shadow.querySelector("button")!,
    input = shadow.querySelector("input")!,
    count = shadow.querySelector("output")!;
  if (root.querySelector(":scope>details>summary")) root.prepend(holder);
  else root.before(holder);
  const mark = document.createElement("style");
  mark.textContent =
    "[data-uil-result]{outline:2px solid #149677!important;outline-offset:-2px!important}";
  document.head.append(mark);
  function find() {
    const q = input.value.trim().toLowerCase(),
      hits: HTMLElement[] = [];
    for (const node of triggers()) {
      const hit =
        !!q &&
        !node.matches(":disabled,[aria-disabled=true]") &&
        !!node.textContent?.toLowerCase().includes(q);
      node.toggleAttribute("data-uil-result", hit);
      if (hit) hits.push(node);
    }
    count.value = q ? hits.length + " 项" : "";
    return hits;
  }
  function expand(open: boolean, focus = true) {
    const before = box.getBoundingClientRect().width;
    box.getAnimations().forEach((a) => a.cancel());
    input.hidden = count.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "返回快捷任务" : "查找快捷任务");
    input.value = "";
    find();
    box.style.width = open ? "100%" : "max-content";
    const after = box.getBoundingClientRect().width;
    if (before && after)
      play(box, [{ width: before + "px" }, { width: after + "px" }]);
    if (focus) (open ? input : button).focus({ preventScroll: true });
  }
  button.onclick = () => expand(!!input.hidden);
  input.oninput = find;
  holder.addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    if (e.key === "Escape" && !input.hidden) {
      e.preventDefault();
      e.stopPropagation();
      expand(false);
    }
    if (e.key === "Enter" && shadow.activeElement === input) {
      e.preventDefault();
      e.stopPropagation();
      const match = find()[0];
      if (match) {
        expand(false, false);
        match.focus();
      }
    }
  });
  signal.addEventListener("abort", () => {
    holder.remove();
    mark.remove();
    for (const el of triggers()) el.removeAttribute("data-uil-result");
  });
}
function pinControls(
  root: HTMLElement,
  cards: () => HTMLElement[],
  refresh: () => void,
  play: MotionPlayer,
  signal: AbortSignal,
  limit: number,
) {
  // Controls are siblings of the links; never nest a button inside an anchor.
  const layer = document.createElement("aside");
  layer.dataset.uilOwned = "true";
  layer.style.cssText =
    "position:absolute;inset:0;pointer-events:none;z-index:2";
  layer.setAttribute("aria-label", "临时置顶，仅本次查看");
  const shadow = layer.attachShadow({ mode: "open" });
  shadow.innerHTML = `<style>button{pointer-events:auto;cursor:pointer;position:absolute;display:grid;place-items:center;box-sizing:border-box;width:34px;height:36px;font:12px system-ui;background:transparent;border:1px solid transparent;color:#52746a;border-radius:10px;padding:0}button:hover{color:#085846;background:#e1f4ed}button:focus-visible{outline:2px solid #0d8465}button[aria-pressed=true]{background:#105c4a;color:white}button[aria-pressed=true] svg{transform:rotate(45deg)}button:disabled{opacity:.36;cursor:default}</style>`;
  const style = document.createElement("style");
  style.textContent =
    "html:root:root:root:root:root [data-uil-stack] > :is(a,article){padding-inline-start:40px!important;box-sizing:border-box!important;order:var(--uil-order,0)!important} :is([data-uil-starred]>article,article[data-uil-starred]){outline:2px solid #269776;outline-offset:-2px}";
  if (getComputedStyle(root).display === "block")
    style.textContent +=
      "[data-uil-stack]{display:flex!important;flex-direction:column!important}";
  document.head.append(style);
  const wasStatic = getComputedStyle(root).position === "static";
  if (wasStatic)
    style.textContent += "[data-uil-stack]{position:relative!important}";
  root.dataset.uilStack = "";
  root.append(layer);
  const controls = new Map<HTMLElement, HTMLButtonElement>(),
    pins: HTMLElement[] = [];
  function arrange() {
    for (const [link, button] of controls) {
      if (!link.isConnected) continue;
      const index = pins.indexOf(link),
        on = index >= 0;
      const x = link.offsetLeft + 2,
        y = link.offsetTop + Math.max(0, (link.offsetHeight - 36) / 2);
      button.style.left = x + "px";
      button.style.top = y + "px";
      button.setAttribute("aria-pressed", String(on));
      button.disabled = !on && pins.length >= limit;
      const label =
        link.querySelector("h1,h2,h3,h4")?.textContent?.trim().slice(0, 50) ||
        "此项";
      button.title = button.disabled
        ? "最多临时置顶 " + limit + " 项"
        : (on ? "取消置顶" : "临时置顶") + " · " + label + " (P)";
      button.setAttribute("aria-label", button.title);
    }
  }
  function toggle(link: HTMLElement) {
    const n = pins.indexOf(link);
    if (n >= 0) pins.splice(n, 1);
    else if (pins.length < limit) pins.unshift(link);
    else return;
    for (const el of controls.keys()) {
      const i = pins.indexOf(el);
      el.toggleAttribute("data-uil-starred", i >= 0);
      if (i < 0) el.style.removeProperty("--uil-order");
      else el.style.setProperty("--uil-order", String(i - limit));
    }
    refresh();
    arrange();
    const button = controls.get(link)!;
    play(button, [{ scale: 0.78 }, { scale: 1 }]);
    if (button.getBoundingClientRect().top < 0)
      button.scrollIntoView({ block: "nearest" });
  }
  const resize = new ResizeObserver(arrange);
  function sync() {
    for (const [link, button] of controls)
      if (link.parentElement !== root) {
        resize.unobserve(link);
        button.remove();
        controls.delete(link);
        const i = pins.indexOf(link);
        if (i >= 0) pins.splice(i, 1);
        link.removeAttribute("data-uil-starred");
        link.style.removeProperty("--uil-order");
      }
    for (const row of cards()) {
      const link = cardRow(row);
      if (controls.has(link)) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.innerHTML =
        '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M6 3h12M8 3v7l-3 4v1h14v-1l-3-4V3M12 15v6"/></svg>';
      btn.onclick = () => toggle(link);
      controls.set(link, btn);
      shadow.append(btn);
      resize.observe(link);
    }
    arrange();
  }
  root.addEventListener(
    "keydown",
    (e) => {
      if (
        e.key.toLowerCase() !== "p" ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.repeat ||
        e.isComposing
      )
        return;
      const link =
        (e.target as HTMLElement).closest<HTMLElement>("article") ??
        (e.target as HTMLElement);
      if (controls.has(link)) {
        e.preventDefault();
        toggle(link);
      }
    },
    { signal },
  );
  sync();
  resize.observe(root);
  const observer = new MutationObserver(sync);
  observer.observe(root, { childList: true });
  signal.addEventListener("abort", () => {
    observer.disconnect();
    resize.disconnect();
    layer.remove();
    style.remove();
    root.removeAttribute("data-uil-stack");
    for (const link of controls.keys()) {
      link.removeAttribute("data-uil-starred");
      link.style.removeProperty("--uil-order");
    }
  });
}
