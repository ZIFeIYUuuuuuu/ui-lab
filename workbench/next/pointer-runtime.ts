// Decorative layers never enter React-owned controls or change their hit targets.
function pointerFeedback(
  root: HTMLElement,
  m: Interaction,
  signal: AbortSignal,
  enabled: () => boolean,
  play: (
    node: HTMLElement,
    frames: Keyframe[],
    delay?: number,
    persist?: boolean,
  ) => void,
  stop: (node: HTMLElement) => void,
) {
  const fine = matchMedia("(hover:hover) and (pointer:fine)");
  let current: HTMLElement | undefined,
    layer: HTMLElement | undefined,
    frame = 0,
    clientX = 0,
    clientY = 0;
  const amount = m.amount / 100;
  const flags = behaviorOf(m);
  const onCard = motionBindings[m.kind].group === "cards";
  const disabled = (el: HTMLElement) =>
    el.matches(":disabled,[aria-disabled=true],[aria-busy=true]") ||
    !!el.closest("[inert],[aria-disabled=true],[aria-busy=true]");
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (current) stop(current);
    if (layer) {
      for (const child of Array.from(layer.children))
        stop(child as HTMLElement);
      layer.remove();
    }
    current = layer = undefined;
  }
  const move = (node: HTMLElement, to: string, hold: boolean) => {
    const from = getComputedStyle(node).translate;
    stop(node);
    play(
      node,
      [
        { translate: from },
        { translate: hold ? to : getComputedStyle(node).translate },
      ],
      0,
      hold,
    );
  };
  function leave() {
    const old = current;
    resetExceptMagnet(old);
  }
  function resetExceptMagnet(old?: HTMLElement) {
    if (old && enabled() && flags.translate && !disabled(old)) {
      cancelAnimationFrame(frame);
      frame = 0;
      current = undefined;
      move(old, "none", false);
    } else reset();
  }
  function render() {
    frame = 0;
    const el = current;
    if (!el || !enabled() || disabled(el) || !el.isConnected) return reset();
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return reset();
    const x = clientX - r.x,
      y = clientY - r.y;
    if (flags.translate) {
      const dx = x - r.width / 2,
        dy = y - r.height / 2;
      const k =
        Math.max(0, 1 - Math.hypot(dx, dy) / (m.limit || 1)) *
        (m.reach || 0) *
        amount;
      const clamp = (v: number) => Math.min(6, Math.max(-6, v * k)) + "px";
      return move(el, clamp(dx) + " " + clamp(dy), true);
    }
    if (!layer) {
      layer = document.createElement("span");
      layer.dataset.uilOwned = "true";
      layer.dataset.uilMotion = m.kind;
      layer.setAttribute("aria-hidden", "true");
      layer.style.cssText =
        "position:fixed;z-index:50;pointer-events:none;overflow:hidden;box-sizing:border-box;";
      layer.style.borderRadius = getComputedStyle(el).borderRadius;
      Object.assign(layer.style, {
        top: r.y + "px",
        left: r.x + "px",
        width: r.width + "px",
        height: r.height + "px",
      });
      document.body.append(layer);
      if (flags.trace) {
        [
          "top:0;left:0;width:100%;height:2px",
          "right:0;top:0;height:100%;width:2px",
          "bottom:0;right:0;width:100%;height:2px",
          "bottom:0;left:0;height:100%;width:2px",
        ].forEach((css, i) => {
          const line = document.createElement("i");
          line.style.cssText = "position:absolute;background:#15b593;" + css;
          line.style.transformOrigin = ["left", "top", "right", "bottom"][i];
          layer!.append(line);
          play(
            line,
            [
              { transform: i % 2 ? "scaleY(0)" : "scaleX(0)" },
              { transform: "none" },
            ],
            i * m.timing.duration,
            true,
          );
        });
      } else {
        for (let i = 0; i < (onCard ? 2 : 1); i++) {
          const light = document.createElement("i");
          light.style.cssText =
            "position:absolute;inset:0;border-radius:inherit;pointer-events:none";
          if (i) {
            light.style.padding = "2px";
            light.style.mask =
              "linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)";
          }
          layer.append(light);
        }
      }
    }
    if (flags.trace) return;
    const size = m.width || 128;
    Array.from(layer.children).forEach((child, i) => {
      const light = child as HTMLElement;
      if (!light.style.backgroundImage) {
        light.style.backgroundImage =
          "radial-gradient(closest-side," +
          (i
            ? "#00be98"
            : flags.horizontal
              ? "rgba(255,255,255,.38)"
              : "rgba(19,190,151,.19)") +
          ",transparent)";
        light.style.backgroundSize = size + "px " + size + "px";
        light.style.backgroundRepeat = "no-repeat";
        light.style.opacity = String(amount);
        light.style.backgroundPosition =
          x -
          size / 2 +
          "px " +
          ((flags.horizontal ? r.height / 2 : y) - size / 2) +
          "px";
        light.style.transition =
          "background-position " + m.timing.duration + "ms " + m.timing.easing;
      }
      light.style.backgroundPosition =
        x -
        size / 2 +
        "px " +
        ((flags.horizontal ? r.height / 2 : y) - size / 2) +
        "px";
    });
  }
  function start(el: HTMLElement, x: number, y: number) {
    if (current !== el) {
      reset();
      current = el;
    }
    clientX = x;
    clientY = y;
    if (!frame) frame = requestAnimationFrame(render);
  }
  root.addEventListener(
    "pointermove",
    (e) => {
      if (!enabled() || !fine.matches || e.pointerType === "touch" || e.buttons)
        return reset();
      const el = onCard
        ? (e.target as Element).closest<HTMLElement>("article")
        : root;
      if (!el || !root.contains(el) || (onCard && !isCardIn(root, el)))
        return reset();
      start(el, e.clientX, e.clientY);
    },
    { signal, passive: true },
  );
  root.addEventListener(
    "focusin",
    (e) => {
      const el = onCard
        ? ((e.target as HTMLElement).closest<HTMLElement>("article") ??
          (e.target as HTMLElement).querySelector<HTMLElement>("article"))
        : root;
      if (el && (e.target as HTMLElement).matches(":focus-visible")) {
        const b = el.getBoundingClientRect();
        start(el, b.left + b.width / 2, b.top + b.height / 2);
      }
    },
    { signal },
  );
  root.addEventListener("pointerleave", leave, { signal });
  for (const type of ["focusout", "pointercancel", "pointerdown"])
    root.addEventListener(type, reset, { signal });
  window.addEventListener("resize", reset, { signal });
  document.addEventListener("scroll", reset, {
    signal,
    capture: true,
    passive: true,
  });
  const watch = new MutationObserver(reset);
  watch.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["disabled", "aria-disabled", "aria-busy"],
  });
  signal.addEventListener("abort", () => watch.disconnect());
  return reset;
}
