// Compiled into the same client component for studio previews and accepted pages.
// Only DOM effects, never invoke the host's click, submit or business callbacks.
type Interaction = {
  id: string;
  kind: keyof typeof motionBindings;
  amount: number;
  timing: { duration: number; easing: string };
  step?: number;
  cap?: number;
  travel?: number;
  tilt?: number;
  shift?: number;
  reach?: number;
  limit?: number;
  width?: number;
};
function cardAnchor(card: HTMLElement) {
  return (
    card.closest<HTMLAnchorElement>("a[href]") ??
    card.querySelector<HTMLAnchorElement>("a[href]")!
  );
}
function cardRow(card: HTMLElement) {
  return card.parentElement?.matches("a") ? card.parentElement : card;
}
function isCardIn(root: HTMLElement, card: HTMLElement) {
  return cardRow(card).parentElement === root;
}
function motionFits(root: HTMLElement, m: Interaction) {
  const recipe = motionBindings[m.kind];
  if (!recipe || recipe.id !== m.id) return false;
  const group = motionGroups[recipe.group];
  return group.members
    ? root.querySelectorAll(group.members).length >= group.min
    : root.matches(group.selector);
}
type MotionFlags = {
  columns?: number;
  styledRadius?: number;
  dispersion?: boolean;
  darkTip?: boolean;
  trackFocus?: boolean;
  taskFinder?: boolean;
  directional?: boolean;
  horizontal?: boolean;
  trace?: boolean;
  translate?: boolean;
};
const behaviorOf = (motion: Interaction): MotionFlags =>
  motionBindings[motion.kind].options;
type Positions = Map<string | HTMLElement, DOMRect>;
function animateGroup(root: HTMLElement, m: Interaction, positions: Positions) {
  if (!motionFits(root, m)) throw Error("交互所需的页面结构已变化，请重新选取");
  const { handler } = motionBindings[m.kind];
  const flags = behaviorOf(m);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover:hover) and (pointer:fine)");
  const controller = new AbortController(),
    { signal } = controller;
  const playing = new Map<HTMLElement, Animation>();
  const amount = Math.min(1, Math.max(0.12, m.amount / 100));
  let paused = document.documentElement.hasAttribute("data-uil-paused");
  const enabled = () =>
    !reduce.matches &&
    !paused &&
    !document.documentElement.classList.contains("is-motion-reduced");
  const timing = {
    ...m.timing,
    easing: CSS.supports("animation-timing-function", m.timing.easing)
      ? m.timing.easing
      : "cubic-bezier(.2,.8,.2,1)",
  };
  function stop(el: HTMLElement) {
    playing.get(el)?.cancel();
    playing.delete(el);
  }
  function play(
    el: HTMLElement,
    frames: Keyframe[],
    delay = 0,
    persist = false,
  ) {
    stop(el);
    if (!enabled()) return;
    const a = el.animate(frames, {
      ...timing,
      delay,
      fill: persist ? "both" : "backwards",
    });
    a.id = "ui-lab:" + m.kind;
    playing.set(el, a);
    a.onfinish = () => {
      if (!persist && playing.get(el) === a) playing.delete(el);
    };
  }
  const disposers: Array<() => void> = [];
  function clear() {
    playing.forEach((a) => a.cancel());
    playing.clear();
    disposers.forEach((fn) => fn());
  }
  document.addEventListener(
    "uistudio:playback",
    (e) => {
      paused = (e as CustomEvent).detail.paused;
      clear();
    },
    { signal },
  );
  reduce.addEventListener("change", clear, { signal });
  fine.addEventListener("change", clear, { signal });
  window.addEventListener("blur", clear, { signal });
  const cards = () =>
    Array.from(root.querySelectorAll<HTMLElement>(motionGroups.cards.members));
  const triggers = () =>
    Array.from(
      root.querySelectorAll<HTMLElement>(motionGroups.disclosure.members),
    );
  const expanded = (node: HTMLElement) =>
    node.matches(
      "details[open]>summary,[aria-expanded=true]:enabled:not([aria-disabled=true])",
    );
  const open = () => triggers().find(expanded);
  const rect = (el: HTMLElement) => el.getBoundingClientRect();
  const px = (x: number) => x.toFixed(2) + "px";
  const translate = (x: number, y: number) => px(x) + " " + px(y);
  let observer: MutationObserver | undefined;
  if (handler === "segment") {
    const refreshSelection = segmentFeedback(
      root,
      m,
      signal,
      enabled,
      play,
      stop,
    );
    disposers.push(() => {
      if (!signal.aborted) refreshSelection();
    });
  } else if (handler === "hint") {
    disposers.push(toolHints(root, m, signal, enabled, play, stop));
  } else if (handler === "finder") {
    commandFinder(root, m, signal, play);
  } else if (handler === "pointer") {
    const reset = pointerFeedback(root, m, signal, enabled, play, stop);
    disposers.push(reset);
  } else if (handler === "reflow") {
    // Filtering may unmount every row while the host fetches data. Use unique
    // link paths in this closure only. Never export URLs, text or query strings.
    function identify(rows: HTMLElement[]) {
      const paths = rows.map((row) => cardAnchor(row).href);
      return new Set(paths).size === rows.length ? paths : rows;
    }
    function remember(rows: HTMLElement[]) {
      if (!rows.length) return;
      const keys = identify(rows);
      positions.clear();
      rows.forEach((el, i) => positions.set(keys[i], rect(el)));
    }
    let previousRows = cards();
    function refresh() {
      const current = cards();
      const keys = identify(current);
      const lastKeys = identify(previousRows);
      previousRows.forEach((el, i) => {
        if (playing.has(el)) {
          const b = positions.get(lastKeys[i]);
          if (el.isConnected && b) {
            const tr = getComputedStyle(el).translate.split(" ");
            positions.set(
              lastKeys[i],
              new DOMRect(
                b.x + (parseFloat(tr[0]) || 0),
                b.y + (parseFloat(tr[1]) || 0),
                b.width,
                b.height,
              ),
            );
          }
          stop(el);
        }
      });
      const before = new Map(positions);
      remember(current);
      previousRows = current;
      if (!enabled() || !before.size) return;
      current.forEach((el, i) => {
        const b = positions.get(keys[i])!,
          a = before.get(keys[i]);
        if (!b.width || b.top > innerHeight || b.bottom < 0) return;
        const delay = Math.min(i * (m.step || 0), m.cap || 0) * 1000;
        if (a) {
          const dx = a.x - b.x,
            dy = a.y - b.y;
          const limit = Math.min(innerHeight * 0.42, b.height * 2.4);
          if (Math.abs(dx) + Math.abs(dy) > 1) {
            const pinned = cardRow(el).hasAttribute("data-uil-starred");
            play(
              el,
              [
                {
                  translate: translate(
                    dx,
                    Math.max(-limit, Math.min(limit, dy)),
                  ),
                },
                { translate: "0px 0px" },
              ],
              pinned ? 0 : delay,
            );
          }
        } else
          play(
            el,
            [
              {
                opacity: 0.24,
                translate: translate(0, 24 * amount),
                scale: 0.98,
              },
              { opacity: 1, translate: "0px 0px", scale: 1 },
            ],
            delay,
          );
      });
    }
    if (
      m.amount >= 67 &&
      m.limit &&
      /grid|flex|block/.test(getComputedStyle(root).display)
    )
      pinControls(root, cards, refresh, play, signal, m.limit);
    refresh();
    const reset = () => remember(cards());
    window.addEventListener("resize", reset, { signal });
    document.addEventListener("scroll", reset, {
      capture: true,
      passive: true,
      signal,
    });
    observer = new MutationObserver(refresh);
    observer.observe(root, { childList: true });
  } else if (handler === "tilt") {
    let current: HTMLElement | undefined,
      raf = 0,
      point = [0, 0];
    const highlight = "inset 0 0 0 2px #10ac8780, 0 8px 20px -10px #064c4154";
    const clearCard = () => {
      current = undefined;
      cancelAnimationFrame(raf);
      raf = 0;
    };
    disposers.push(clearCard);
    function transition(el: HTMLElement, to: Keyframe, hold: boolean) {
      // Retarget from the current rendered pose, including mid-return.
      const cs = getComputedStyle(el);
      const from: Keyframe = {};
      for (const k of Object.keys(to))
        from[k] = cs.getPropertyValue(
          k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()),
        );
      stop(el);
      const rest = getComputedStyle(el),
        end: Keyframe = {};
      for (const k of Object.keys(to))
        end[k] = hold
          ? to[k]
          : rest.getPropertyValue(
              k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()),
            );
      play(el, [from, end], 0, hold);
    }
    function pose(el: HTMLElement, x: number, y: number, active: boolean) {
      const b = rect(cardRow(el));
      if (!b.width || !b.height) return;
      const dx = x - b.left - b.width / 2,
        dy = y - b.top - b.height / 2;
      if (flags.directional) {
        const d = (m.reach || 0) * amount * 0.32;
        const [tx, ty] =
          Math.abs(dx) > Math.abs(dy)
            ? [Math.sign(dx) * d, 0]
            : [0, Math.sign(dy) * d];
        transition(el, { boxShadow: highlight }, active);
        for (const [i, node] of Array.from(el.children).entries()) {
          if (!(node instanceof HTMLElement)) continue;
          const sign = i === 0 ? 1 : -0.5;
          transition(
            node,
            { translate: translate(tx * sign, ty * sign) },
            active,
          );
        }
      } else {
        const k = amount * 0.24,
          u = Math.max(-0.5, Math.min(0.5, dx / b.width)) * k,
          v = Math.max(-0.5, Math.min(0.5, dy / b.height)) * k;
        const rot = m.tilt || 0,
          shift = m.shift || 0;
        transition(
          el,
          {
            transform:
              "perspective(1100px) translate(" +
              px(u * shift) +
              "," +
              px(-v * shift) +
              ") rotateX(" +
              v * rot +
              "deg) rotateY(" +
              -u * rot +
              "deg) scale(" +
              (1 + 0.04 * k) +
              ")",
            boxShadow: highlight,
          },
          active,
        );
      }
    }
    function leave() {
      if (current?.isConnected) pose(current, 0, 0, false);
      clearCard();
    }
    root.addEventListener(
      "pointermove",
      (e) => {
        if (
          !enabled() ||
          !fine.matches ||
          e.pointerType === "touch" ||
          e.buttons
        )
          return;
        const el = (e.target as Element).closest<HTMLElement>("article");
        if (
          !el ||
          !isCardIn(root, el) ||
          cardAnchor(el).matches("[aria-disabled=true]")
        )
          return leave();
        if (current !== el) {
          leave();
          current = el;
        } else if (flags.directional) return;
        point = [e.clientX, e.clientY];
        if (!raf)
          raf = requestAnimationFrame(() => {
            raf = 0;
            if (current?.isConnected) pose(current, point[0], point[1], true);
          });
      },
      { signal, passive: true },
    );
    for (const type of ["pointerleave", "pointercancel", "pointerdown"])
      root.addEventListener(type, leave, { signal });
    document.addEventListener("scroll", leave, {
      signal,
      capture: true,
      passive: true,
    });
    observer = new MutationObserver(clear);
    observer.observe(root, { childList: true });
  } else {
    const holder = root.parentElement!;
    let opened = new Set(triggers().filter(expanded));
    let active = open(),
      hover: HTMLElement | undefined,
      indicator: HTMLElement | undefined;
    const remove = () => {
      if (indicator) {
        stop(indicator);
        indicator.remove();
        indicator = undefined;
      }
      hover = undefined;
    };
    disposers.push(remove);
    function track(next?: HTMLElement, immediate = false) {
      if (
        !enabled() ||
        !next ||
        !root.contains(next) ||
        next.matches(":disabled,[aria-disabled=true]")
      )
        return remove();
      const r = rect(next);
      if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight)
        return remove();
      const old = indicator ? rect(indicator) : null;
      if (!indicator) {
        indicator = document.createElement("span");
        indicator.dataset.uilOwned = "true";
        indicator.dataset.uilMotion = m.kind;
        indicator.setAttribute("aria-hidden", "true");
        indicator.style.cssText =
          "position:fixed;pointer-events:none;z-index:50;box-sizing:border-box;background:#1aae871c;box-shadow:inset 0 0 0 1.5px #11a985bb,0 3px 10px #0e86541a;transform-origin:0 0";
        document.body.append(indicator);
      }
      stop(indicator);
      Object.assign(indicator.style, {
        left: px(r.x),
        top: px(r.y),
        width: px(r.width),
        height: px(r.height),
        borderRadius: getComputedStyle(next).borderRadius,
      });
      if (immediate) return;
      play(
        indicator,
        old
          ? [
              {
                transform:
                  "translate(" +
                  px(old.x - r.x) +
                  "," +
                  px(old.y - r.y) +
                  ") scale(" +
                  old.width / r.width +
                  "," +
                  old.height / r.height +
                  ")",
              },
              { transform: "none" },
            ]
          : [
              { opacity: 0, transform: "scale(.96)" },
              { opacity: 1, transform: "none" },
            ],
      );
    }
    if (flags.trackFocus) {
      function follow(e: Event) {
        if (
          e instanceof PointerEvent &&
          (e.pointerType === "touch" || !fine.matches)
        )
          return;
        const node = (e.target as Element).closest<HTMLElement>(
          "button,summary",
        );
        if (node && triggers().includes(node) && node !== hover) {
          hover = node;
          track(node);
        }
      }
      function back() {
        hover = undefined;
        track(open());
      }
      root.addEventListener("pointerover", follow, { signal });
      root.addEventListener("focusin", follow, { signal });
      root.addEventListener("pointerleave", back, { signal });
      root.addEventListener("pointercancel", back, { signal });
      root.addEventListener("focusout", back, { signal });
      const sync = () => track(hover || open(), true);
      window.addEventListener("resize", sync, { signal });
      document.addEventListener("scroll", remove, {
        capture: true,
        passive: true,
        signal,
      });
      const size = new ResizeObserver(sync);
      size.observe(root);
      signal.addEventListener("abort", () => size.disconnect());
      track(active);
    }
    if (
      flags.taskFinder &&
      m.amount >= 67 &&
      m.width &&
      !root.closest("form") &&
      triggers().length >= 2
    )
      taskSearch(root, triggers, play, signal, m.width);
    let previous = rect(root);
    const sample = () => {
      previous = rect(root);
    };
    root.addEventListener("click", sample, { capture: true, signal });
    observer = new MutationObserver(() => {
      const justOpened = triggers().find(
        (node) => expanded(node) && !opened.has(node),
      );
      const next = justOpened || open(),
        last = active;
      opened = new Set(triggers().filter(expanded));
      active = next;
      if (!enabled()) return;
      if (flags.trackFocus) {
        track(hover || next);
        return;
      }
      if (next === last) return;
      const list = triggers();
      const sign =
        next && last && list.indexOf(next) < list.indexOf(last) ? -1 : 1;
      const panel = root.nextElementSibling;
      const inserted = next?.matches("summary")
        ? (next.nextElementSibling as HTMLElement | null)
        : next &&
            panel instanceof HTMLElement &&
            panel.matches("div,section,ul,[role=region]") &&
            panel.querySelector("button,a")
          ? panel
          : null;
      if (flags.taskFinder) {
        stop(root);
        const b = rect(root);
        play(root, [
          {
            translate: translate(previous.x - b.x, previous.y - b.y),
            scale: 1 - 0.035 * amount,
          },
          { translate: "0px 0px", scale: 1 },
        ]);
        if (inserted)
          play(inserted, [
            {
              opacity: 0.18,
              scale: "1 " + (1 - 0.6 * amount),
              transformOrigin: "50% 0%",
            },
            { opacity: 1, scale: "1 1", transformOrigin: "50% 0%" },
          ]);
      } else if (inserted) {
        const distance =
          Math.min(
            m.travel || 0,
            inserted.clientWidth * 0.25,
            Math.max(
              0,
              sign > 0
                ? innerWidth - rect(inserted).right
                : rect(inserted).left,
            ) - 3,
            82,
          ) * amount;
        play(inserted, [
          {
            translate: translate(sign * Math.max(0, distance), 0),
            opacity: 0.08,
            filter: "blur(4px)",
          },
          { translate: "0px 0px", opacity: 1, filter: "blur(0px)" },
        ]);
      }
      previous = rect(root);
    });
    observer.observe(holder, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-expanded", "open", "disabled", "aria-disabled"],
      childList: true,
    });
  }
  return () => {
    controller.abort();
    observer?.disconnect();
    clear();
  };
}
type MotionPlayer = (
  el: HTMLElement,
  frames: Keyframe[],
  delay?: number,
) => void;
