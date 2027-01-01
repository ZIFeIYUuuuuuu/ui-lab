// Real state belongs to the host. Move focus and decorate it, never synthesize
// a click, submit a form or copy a query out of the page.
type GroupStop = (el: HTMLElement) => void;
function groupButton(el: Element | null): el is HTMLButtonElement {
  return (
    el instanceof HTMLButtonElement &&
    !el.matches(":disabled,[aria-disabled=true],[aria-busy=true]") &&
    !el.closest("[inert],[hidden],[aria-hidden=true]") &&
    el.offsetWidth > 0 &&
    el.offsetHeight > 0 &&
    getComputedStyle(el).visibility !== "hidden"
  );
}
function segmentFeedback(
  root: HTMLElement,
  m: Interaction,
  signal: AbortSignal,
  enabled: () => boolean,
  play: MotionPlayer,
  stop: GroupStop,
) {
  const nodes = () =>
    Array.from(root.querySelectorAll(motionGroups.segments.members)).filter(
      groupButton,
    );
  const selected = () =>
    nodes().filter((n) =>
      n.matches("[aria-pressed=true],[aria-selected=true]"),
    );
  let pill: HTMLElement | undefined;
  const clear = () => {
    if (pill) {
      stop(pill);
      pill.remove();
      pill = undefined;
    }
  };
  function paint(el: HTMLElement, animate = true) {
    const r = el.getBoundingClientRect();
    if (
      !r.width ||
      r.bottom < 0 ||
      r.top > innerHeight ||
      r.right < 0 ||
      r.left > innerWidth
    )
      return clear();
    const old = pill?.getBoundingClientRect();
    if (!pill) {
      pill = document.createElement("span");
      pill.dataset.uilOwned = "true";
      pill.dataset.uilMotion = m.kind;
      pill.setAttribute("aria-hidden", "true");
      pill.style.cssText =
        "pointer-events:none;position:fixed;box-sizing:border-box;z-index:45;border-radius:99px;transform-origin:center";
      document.body.append(pill);
    }
    stop(pill);
    const prism = behaviorOf(m).dispersion;
    Object.assign(pill.style, {
      left: r.left + "px",
      top: r.top + "px",
      width: r.width + "px",
      height: r.height + "px",
      background: prism
        ? "linear-gradient(130deg,#87b9ff38,#ffffff05 41%,#fdbf722c)"
        : "#1aa78418",
      boxShadow: prism
        ? "inset 2px 0 #55baff,inset -2px 0 #ef8c5d,inset 0 0 0 1px #6573a4aa,0 2px 6px #11223320"
        : "inset 0 -2px #128369,inset 0 0 0 1px #13957870",
      borderRadius: prism ? "99px" : getComputedStyle(el).borderRadius,
    });
    if (!enabled() || !animate || !old || !old.width) return;
    const dx = old.x + old.width / 2 - r.x - r.width / 2,
      dy = old.y + old.height / 2 - r.y - r.height / 2;
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(old.width - r.width) < 0.5)
      return;
    const k = m.amount / 100;
    const frames: Keyframe[] = [
      {
        transform:
          "translate(" +
          dx +
          "px," +
          dy +
          "px) scale(" +
          old.width / r.width +
          "," +
          old.height / r.height +
          ")",
      },
    ];
    if (prism) {
      const v = Math.min(1, Math.abs(dx) / r.width) * k;
      const sx = 1 + v * (m.shift || 0),
        sy = 1 - v * (m.tilt || 0);
      frames.push({
        offset: 0.43,
        transform:
          "translate(" +
          dx * 0.5 +
          "px," +
          dy * 0.5 +
          "px) scale(" +
          sx +
          "," +
          sy +
          ")",
        ...(prism
          ? {
              boxShadow:
                "inset 6px 0 #469affbb,inset -6px 0 #ff8764bb,0 0 9px #4d83ff4a",
            }
          : {}),
      });
    }
    frames.push({ transform: "none" });
    play(pill, frames);
  }
  function sync(animate = true) {
    const active = selected();
    if (active.length !== 1) return clear();
    paint(active[0], animate);
  }
  // When the host already handles keyboard selection, its own default wins.
  root.addEventListener(
    "keydown",
    (e) => {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        root.matches("[role=tablist]")
      )
        return;
      const list = nodes(),
        i = list.indexOf(e.target as HTMLButtonElement);
      if (i < 0) return;
      const dest: Record<string, number> = {
        ArrowLeft: (i + list.length - 1) % list.length,
        ArrowRight: (i + 1) % list.length,
        Home: 0,
        End: list.length - 1,
      };
      if (!Object.hasOwn(dest, e.key)) return;
      e.preventDefault();
      list[dest[e.key]].focus();
    },
    { signal },
  );
  const update = () => sync();
  const snap = () => sync(false);
  const observer = new MutationObserver(update);
  observer.observe(root, {
    subtree: true,
    attributes: true,
    attributeFilter: [
      "aria-pressed",
      "aria-selected",
      "aria-disabled",
      "disabled",
    ],
    childList: true,
  });
  const size = new ResizeObserver(snap);
  size.observe(root);
  window.addEventListener("resize", snap, { signal });
  window.addEventListener("focus", () => sync(false), { signal });
  document.addEventListener("uistudio:playback", snap, { signal });
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
    "change",
    snap,
    { signal },
  );
  matchMedia("(hover:hover) and (pointer:fine)").addEventListener(
    "change",
    snap,
    { signal },
  );
  document.addEventListener("scroll", snap, {
    capture: true,
    passive: true,
    signal,
  });
  signal.addEventListener("abort", () => {
    clear();
    size.disconnect();
    observer.disconnect();
  });
  sync(false);
  return snap;
}

// Keep the rounded box, its margin and the entire transition corridor clear.
// If adjacent rows leave no room, slide along the row, then try lateral space.
function placeHint(
  trigger: HTMLElement,
  tip: HTMLElement,
  gap: number,
  from: DOMRect | null,
) {
  const control = trigger.getBoundingClientRect();
  const w = tip.offsetWidth,
    h = tip.offsetHeight,
    margin = 6;
  const maxX = innerWidth - w - margin,
    maxY = innerHeight - h - margin;
  if (maxX < margin || maxY < margin) return;
  const rectangles = Array.from(
    document.querySelectorAll<HTMLElement>(
      "button,a[href],input:not([type=hidden]),textarea,select,[role=button],[role=tab],summary,[contenteditable=true],[tabindex]:not([tabindex='-1'])",
    ),
  )
    .filter((node) => !node.contains(trigger) || node === trigger)
    .map((node) => node.getBoundingClientRect())
    .filter(
      (r) =>
        r.width &&
        r.height &&
        r.right > 0 &&
        r.left < innerWidth &&
        r.bottom > 0 &&
        r.top < innerHeight,
    );
  const free = (x: number, y: number, right: number, bottom: number) =>
    rectangles.every(
      (r) =>
        right + 4 <= r.left ||
        x - 4 >= r.right ||
        bottom + 4 <= r.top ||
        y - 4 >= r.bottom,
    );
  const center = control.left + (control.width - w) / 2;
  const middle = control.top + (control.height - h) / 2;
  const candidates = [
    [center, control.top - h - gap],
    [center, control.bottom + gap],
    [control.right + gap, middle],
    [control.left - w - gap, middle],
  ];
  for (const r of rectangles) {
    if (
      r.bottom < control.top - h - 2 * gap ||
      r.top > control.bottom + h + 2 * gap
    )
      continue;
    for (const y of [control.top - h - gap, control.bottom + gap]) {
      candidates.push([r.left - w - gap, y], [r.right + gap, y]);
    }
    candidates.push([center, r.top - h - gap], [center, r.bottom + gap]);
  }
  let best:
    { x: number; y: number; canTravel: boolean; cost: number } | undefined;
  for (const [left, top] of candidates) {
    const x = Math.round(Math.min(maxX, Math.max(margin, left)));
    const y = Math.round(Math.min(maxY, Math.max(margin, top)));
    const cost =
      Math.hypot(x - center, y - middle) + (y >= control.bottom ? 4 : 0);
    if (
      cost > Math.max(220, w) ||
      (best && cost >= best.cost) ||
      !free(x, y, x + w, y + h)
    )
      continue;
    const canTravel =
      !!from &&
      Math.abs(from.width - w) < 1 &&
      Math.abs(from.height - h) < 1 &&
      free(
        Math.min(x, from.x),
        Math.min(y, from.y),
        Math.max(x + w, from.right),
        Math.max(y + h, from.bottom),
      );
    best = { x, y, canTravel, cost };
  }
  return best;
}

function toolHints(
  root: HTMLElement,
  m: Interaction,
  signal: AbortSignal,
  enabled: () => boolean,
  play: MotionPlayer,
  stop: GroupStop,
) {
  const tip = document.createElement("span");
  tip.dataset.uilOwned = "true";
  tip.dataset.uilTip = m.kind;
  tip.id = "uil-tip-" + crypto.randomUUID();
  tip.setAttribute("role", "tooltip");
  tip.style.cssText =
    "position:fixed;pointer-events:none;z-index:80;padding:7px 11px;max-width:min(280px,88vw);font:500 13px/1.45 system-ui;white-space:normal;overflow-wrap:anywhere;border-radius:10px;box-shadow:0 7px 24px #14252224;box-sizing:border-box;";
  Object.assign(
    tip.style,
    behaviorOf(m).darkTip
      ? { background: "#133c32", color: "#fff" }
      : {
          background: "#fffcf4",
          color: "#26362d",
          border: "1px solid #d5dcd4",
        },
  );
  let current: HTMLButtonElement | undefined,
    prior: string | null = null,
    description: string | null = null,
    timer = 0,
    until = 0;
  const release = () => {
    if (!current) return;
    if (prior !== null && !current.hasAttribute("title")) current.title = prior;
    if (
      current.getAttribute("aria-describedby") ===
      [description, tip.id].filter(Boolean).join(" ")
    ) {
      if (description === null) current.removeAttribute("aria-describedby");
      else current.setAttribute("aria-describedby", description);
    }
    current = undefined;
  };
  function clear() {
    window.clearTimeout(timer);
    release();
    stop(tip);
    tip.remove();
    until = 0;
  }
  function leave() {
    window.clearTimeout(timer);
    release();
    if (tip.isConnected) {
      until = performance.now() + (m.cap || 0);
      timer = window.setTimeout(clear, m.cap);
    }
  }
  function enter(e: Event) {
    if (e instanceof PointerEvent && e.pointerType === "touch") return;
    const button = (e.target as Element).closest("button");
    if (!groupButton(button) || button.parentElement !== root) return;
    if (current === button && (e.type !== "focusin" || tip.isConnected)) return;
    window.clearTimeout(timer);
    release();
    current = button;
    prior = button.getAttribute("title");
    description = button.getAttribute("aria-describedby");
    const title =
      prior || button.getAttribute("aria-label") || button.innerText;
    if (!title?.trim()) return clear();
    if (prior !== null) button.removeAttribute("title");
    const show = () => {
      if (
        !groupButton(button) ||
        !root.contains(button) ||
        current !== button ||
        !button.matches(":hover,:focus")
      )
        return clear();
      const from = tip.isConnected ? tip.getBoundingClientRect() : null;
      stop(tip);
      tip.textContent = title.trim();
      document.body.append(tip);
      button.setAttribute(
        "aria-describedby",
        [description, tip.id].filter(Boolean).join(" "),
      );
      const destination = placeHint(button, tip, m.reach ?? 9, from);
      if (!destination) return clear();
      const { x, y, canTravel } = destination;
      tip.style.left = x + "px";
      tip.style.top = y + "px";
      if (enabled())
        play(
          tip,
          from && canTravel
            ? [
                {
                  transform:
                    "translate(" + (from.x - x) + "px," + (from.y - y) + "px)",
                },
                { transform: "none" },
              ]
            : [{ opacity: 0 }, { opacity: 1 }],
        );
    };
    if (e.type === "focusin" || tip.isConnected || performance.now() < until)
      show();
    else timer = window.setTimeout(show, m.step);
  }
  root.addEventListener("pointerover", enter, { signal });
  root.addEventListener("focusin", enter, { signal });
  root.addEventListener(
    "pointerout",
    (e) => {
      if (
        current &&
        current !== document.activeElement &&
        !current.contains(e.relatedTarget as Node | null)
      )
        leave();
    },
    { signal },
  );
  document.addEventListener("uistudio:dismiss-tip", clear, { signal });
  root.addEventListener("focusout", leave, { signal });
  root.addEventListener("pointerdown", clear, { signal });
  document.addEventListener(
    "keydown",
    (e) => {
      if (
        (e.key === "Escape" && current) ||
        (e.key === "Escape" && tip.isConnected)
      ) {
        clear();
        e.preventDefault();
        e.stopPropagation();
      }
    },
    { signal, capture: true },
  );
  // A scroll queued by hydration must not cancel a pending first hover if
  // the same trigger is still under the pointer. Resolve geometry at show time.
  document.addEventListener(
    "scroll",
    () => {
      if (!tip.isConnected && current?.matches(":hover,:focus-visible")) return;
      clear();
    },
    {
      signal,
      capture: true,
      passive: true,
    },
  );
  window.addEventListener("resize", clear, { signal });
  const observer = new MutationObserver(() => {
    if (current && (!root.contains(current) || !groupButton(current))) clear();
  });
  observer.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["disabled", "aria-disabled"],
  });
  signal.addEventListener("abort", () => observer.disconnect());
  return clear;
}

function commandFinder(
  root: HTMLElement,
  m: Interaction,
  signal: AbortSignal,
  play: MotionPlayer,
) {
  const cards = motionBindings[m.kind].group === "cards";
  const label = cards ? "查找本页卡片" : "查找工具";
  const mount = document.createElement("aside");
  mount.dataset.uilOwned = "true";
  mount.style.cssText = cards
    ? "grid-column:1/-1;order:-1;justify-self:start"
    : "flex:none;display:inline-flex;align-items:center;order:-1";
  const shadow = mount.attachShadow({ mode: "open" });
  shadow.innerHTML = `<style>button{display:inline-flex;align-items:center;justify-content:center;gap:7px;background:#f4faf6;color:#175242;border:1px solid #b6d7c9;cursor:pointer;font:550 13px system-ui;border-radius:11px;padding:0 10px;height:36px;white-space:nowrap}button:focus-visible{outline:2px solid #147f67;outline-offset:2px}button:hover{background:#e1f4eb}kbd{font:11px system-ui;background:#fff;border:1px solid #c8d9d3;padding:1px 4px;border-radius:4px}@media(max-width:570px){.compact span,.compact kbd{display:none}}</style><button type="button" aria-haspopup="dialog"><svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M13 13l5 5"/></svg><span></span><kbd>⌘ K</kbd></button>`;
  const trigger = shadow.querySelector("button")!;
  trigger.setAttribute("aria-label", label);
  trigger.querySelector("span")!.textContent = label;
  if (!cards) trigger.className = "compact";
  if (!navigator.platform.includes("Mac"))
    trigger.querySelector("kbd")!.textContent = "Ctrl K";
  root.append(mount);
  const modal = document.createElement("dialog");
  modal.dataset.uilOwned = "true";
  modal.dataset.uilFinder = m.kind;
  modal.setAttribute("aria-label", label);
  modal.style.cssText =
    "border:0;padding:0;box-sizing:border-box;max-width:calc(100vw - 28px);width:440px;max-height:80dvh;margin:auto;border-radius:18px;background:#fff;box-shadow:0 12px 60px #071d1844";
  const panel = document.createElement("div");
  modal.append(panel);
  const body = panel.attachShadow({ mode: "open" });
  body.innerHTML = `<style>
 *{box-sizing:border-box}section{font:14px/1.5 system-ui;color:#18352a;padding:10px;background:white}
 header,footer,[role=option]{display:flex;align-items:center;gap:10px}
 header{padding:6px 9px 13px;border-bottom:1px solid #dde9e3}
 input{font:16px system-ui;min-width:0;flex:1;padding:6px;background:white;color:#162723;border:none;outline:0}
 button{border:1px solid #d0ded6;border-radius:7px;background:#f8faf9;color:#365449;font:13px system-ui;padding:5px 8px;cursor:pointer}
 [role=listbox]{margin:7px 0;max-height:min(44dvh,322px);overflow-y:auto}
 [role=option]{padding:11px 12px;cursor:pointer;border-radius:10px;margin-block:2px;overflow-wrap:anywhere}
 [aria-selected=true]{background:#e3f5ec;color:#114d3f;font-weight:600}
 [role=option] span{flex:1}
 [role=option] small{color:#63736d;font-size:12px}
 footer{border-top:1px solid #e1e9e5;font-size:12px;color:#5a6f64;padding:10px 8px 1px;justify-content:space-between}p{padding:12px;color:#4d6559}
 </style><section><header><input role="combobox" aria-controls="choices" aria-expanded="true" aria-autocomplete="list" autocomplete="off"><button type="button" aria-label="关闭搜索">Esc</button></header><div role="listbox" id="choices"></div><footer><span>↑ ↓ 选择　↵ 定位原控件</span><output></output></footer></section>`;
  const input = body.querySelector("input")!,
    list = body.querySelector<HTMLElement>("[role=listbox]")!,
    status = body.querySelector("output")!;
  input.placeholder = cards ? "输入本页卡片标题…" : "输入工具名称…";
  input.setAttribute("aria-label", label);
  const veil = document.createElement("style");
  veil.textContent =
    "dialog[data-uil-finder]::backdrop{background:#0c241f47;backdrop-filter:blur(3px)}";
  document.head.append(veil);
  document.body.append(modal);
  let rows: HTMLElement[] = [],
    index = 0,
    returnTo: HTMLElement = trigger;
  function title(node: HTMLElement) {
    return (
      (cards
        ? (node.closest("article") ?? node).querySelector("h1,h2,h3,h4,strong")
            ?.textContent
        : node.getAttribute("aria-label")) ||
      (cards ? node.getAttribute("aria-label") : node.innerText) ||
      node.title ||
      ""
    )
      .trim()
      .slice(0, 96);
  }
  function choices(): HTMLElement[] {
    return cards
      ? Array.from(
          root.querySelectorAll<HTMLElement>(motionGroups.cards.members),
        )
          .map((card) => cardAnchor(card))
          .filter(
            (n) =>
              n.offsetWidth &&
              n.offsetHeight &&
              !n.matches("[aria-disabled=true],[inert]"),
          )
      : Array.from(root.querySelectorAll(":scope>button")).filter(groupButton);
  }
  function select(i: number) {
    if (!rows.length) {
      input.removeAttribute("aria-activedescendant");
      return;
    }
    index = (i + rows.length) % rows.length;
    Array.from(list.children).forEach((el, j) =>
      el.setAttribute("aria-selected", String(index === j)),
    );
    const target = list.children[index];
    input.setAttribute("aria-activedescendant", target.id);
    target.scrollIntoView({ block: "nearest" });
  }
  function finish(node?: HTMLElement) {
    if (node && !choices().includes(node)) {
      render();
      return;
    }
    modal.close();
    list.replaceChildren();
    input.value = "";
    rows = [];
    const dest = node || returnTo;
    dest.focus({ preventScroll: true });
    if (node) {
      node.scrollIntoView({ block: "nearest", inline: "nearest" });
      play(node, [
        { outline: "3px solid #0e956e", outlineOffset: "2px" },
        { outline: "2px solid transparent", outlineOffset: "6px" },
      ]);
    }
  }
  function render() {
    const height = list.offsetHeight;
    list.replaceChildren();
    const q = input.value.trim().toLocaleLowerCase();
    rows = choices().filter(
      (node) => !!title(node) && title(node).toLocaleLowerCase().includes(q),
    );
    rows.forEach((node, i) => {
      const row = document.createElement("div");
      row.setAttribute("role", "option");
      row.id = "choice-" + i;
      const text = document.createElement("span"),
        num = document.createElement("small");
      text.textContent = title(node);
      num.textContent = String(i + 1).padStart(2, "0");
      row.append(num, text);
      row.addEventListener("pointermove", () => {
        if (index !== i) select(i);
      });
      row.onclick = () => finish(node);
      list.append(row);
    });
    if (!rows.length) {
      const empty = document.createElement("p");
      empty.textContent = "没有匹配项";
      list.append(empty);
    }
    status.value = rows.length + " 项";
    select(0);
    stopHeight();
    if (height && cards && height !== list.offsetHeight)
      play(list, [
        { height: height + "px" },
        { height: list.offsetHeight + "px" },
      ]);
  }
  function stopHeight() {
    for (const a of list.getAnimations()) a.cancel();
  }
  function open() {
    if (modal.open || !root.isConnected || !mount.isConnected) return;
    const focused = document.activeElement;
    returnTo =
      focused instanceof HTMLElement &&
      root.contains(focused) &&
      focused !== mount
        ? focused
        : trigger;
    input.value = "";
    modal.showModal();
    render();
    input.focus();
    play(panel, [
      { opacity: 0.2, transform: "translateY(-9px)" },
      { opacity: 1, transform: "none" },
    ]);
  }
  root.addEventListener(
    "keydown",
    (e) => {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.repeat ||
        (!e.ctrlKey && !e.metaKey) ||
        e.key.toLowerCase() !== "k"
      )
        return;
      e.preventDefault();
      open();
    },
    { signal },
  );
  trigger.onclick = open;
  input.oninput = render;
  body.querySelector("button")!.onclick = () => finish();
  modal.addEventListener("cancel", (e) => {
    e.preventDefault();
    finish();
  });
  modal.onclick = (e) => {
    if (e.target === modal) finish();
  };
  input.onkeydown = (e) => {
    if (e.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      select(index + (e.key === "ArrowDown" ? 1 : -1));
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (!e.repeat && rows[index]) finish(rows[index]);
    }
  };
  signal.addEventListener("abort", () => {
    if (modal.open) modal.close();
    mount.remove();
    modal.remove();
    veil.remove();
    rows = [];
  });
}
