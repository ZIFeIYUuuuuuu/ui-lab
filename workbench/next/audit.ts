// Serialized as a function for CDP / Playwright. All helpers stay inside this
// boundary. Do not collect values, form state, DOM strings, URLs or text.
export type AuditInput = {
  selector: string;
  protectedTargets?: string[];
  locks?: string[];
  parts?: string[];
};
export function auditSurface(check: AuditInput) {
  const internal = "nextjs-portal,[data-uil-owned],script,style,template";
  const skipped =
    internal + ",input,textarea,select,[contenteditable],[role=textbox]";
  const actionable =
    "button,a[href],input:not([type=hidden]),textarea,select,summary,[role=button],[role=tab],[role=checkbox],[role=switch]";
  const targets = document.querySelectorAll<HTMLElement>(check.selector);
  const root = targets[0];
  function visible(el: HTMLElement) {
    const rect = el.getBoundingClientRect();
    return (
      rect.width > 1 &&
      rect.height > 1 &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
      Number(getComputedStyle(el).opacity) > 0.1
    );
  }
  function rgb(value: string) {
    const hit = value.match(
      /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+)(%?))?\s*\)$/i,
    );
    return hit
      ? [+hit[1], +hit[2], +hit[3], +(hit[4] ?? 1) * (hit[5] ? 0.01 : 1)]
      : null;
  }
  function blend(front: number[], back: number[]) {
    const alpha = front[3] + back[3] * (1 - front[3]);
    return !alpha
      ? [0, 0, 0, 0]
      : [
          ...[0, 1, 2].map(
            (i) =>
              (front[i] * front[3] + back[i] * back[3] * (1 - front[3])) /
              alpha,
          ),
          alpha,
        ];
  }
  function luminance(color: number[]) {
    return color.slice(0, 3).reduce((sum, n, i) => {
      const v = n / 255;
      return (
        sum +
        [0.2126, 0.7152, 0.0722][i] *
          (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      );
    }, 0);
  }
  function contrast(el: HTMLElement) {
    if (!visible(el)) return null;
    const ink = rgb(getComputedStyle(el).color);
    if (!ink) return null;
    // A positioned decorative layer is outside the text's ancestor color
    // stack. Mark unknown instead of attributing the page's color to it.
    const control = el.closest("button,a,[role=button],[role=tab]");
    if (control) {
      const bounds = el.getBoundingClientRect();
      for (const layer of control.querySelectorAll<HTMLElement>(
        "[aria-hidden=true],span,i",
      )) {
        if (layer === el || layer.contains(el) || !visible(layer)) continue;
        const css = getComputedStyle(layer);
        if (
          !["absolute", "fixed"].includes(css.position) ||
          (css.backgroundImage === "none" &&
            rgb(css.backgroundColor)?.[3] === 0)
        )
          continue;
        const rect = layer.getBoundingClientRect();
        if (
          rect.left < bounds.left + bounds.width / 2 &&
          rect.right > bounds.left + bounds.width / 2 &&
          rect.top < bounds.top + bounds.height / 2 &&
          rect.bottom > bounds.top + bounds.height / 2
        )
          return null;
      }
    }
    let bg = [0, 0, 0, 0];
    for (let node: HTMLElement | null = el; node; node = node.parentElement) {
      const css = getComputedStyle(node);
      if (
        css.opacity !== "1" ||
        css.mixBlendMode !== "normal" ||
        css.filter !== "none"
      )
        return null;
      if (bg[3] >= 1) continue;
      if (
        css.backgroundImage !== "none" ||
        css.backdropFilter !== "none" ||
        ["::before", "::after"].some(
          (p) =>
            !["none", "normal"].includes(getComputedStyle(node, p).content),
        )
      )
        return null;
      const layer = rgb(css.backgroundColor);
      if (!layer) return null;
      bg = blend(bg, layer);
    }
    if (bg[3] < 1) {
      if (
        getComputedStyle(document.documentElement).colorScheme.includes("dark")
      )
        return null;
      bg = blend(bg, [255, 255, 255, 1]);
    }
    const fgL = luminance(blend(ink, bg)),
      bgL = luminance(bg);
    return (Math.max(fgL, bgL) + 0.05) / (Math.min(fgL, bgL) + 0.05);
  }
  const profiles: Record<string, string[]> = {
    layout: [
      "display",
      "position",
      "grid-template-columns",
      "grid-column",
      "grid-row",
      "flex-direction",
      "gap",
      "margin",
      "padding",
      "width",
      "height",
      "align-items",
      "justify-content",
      "order",
      "overflow",
      "transform",
    ],
    type: [
      "font-size",
      "font-family",
      "font-weight",
      "letter-spacing",
      "line-height",
      "text-align",
    ],
    color: [
      "color",
      "background-color",
      "background-image",
      "border-color",
      "opacity",
      "box-shadow",
      "fill",
      "stroke",
    ],
    radius: ["border-radius", "border-width"],
    crop: ["object-fit", "object-position", "aspect-ratio"],
    motion: [
      "animation-name",
      "animation-duration",
      "transition-property",
      "transition-duration",
      "transition-timing-function",
    ],
  };
  function digest(value: string) {
    let result = 2166136261;
    for (let i = 0; i < value.length; i++)
      result = Math.imul(result ^ value.charCodeAt(i), 16777619);
    return (result >>> 0).toString(16);
  }
  const locked: Record<string, string | null> = {};
  function lock(selector: string, keys: string[], deep: boolean) {
    const matches = document.querySelectorAll<HTMLElement>(selector);
    if (!matches.length || (deep && matches.length !== 1)) return null;
    const nodes = deep
      ? [matches[0], ...matches[0].querySelectorAll<HTMLElement>("*")]
      : [...matches];
    const props = keys.flatMap((key) => profiles[key] ?? []);
    return digest(
      JSON.stringify(
        nodes
          .filter((node) => !node.closest(internal))
          .map((node) => {
            const css = getComputedStyle(node),
              rect = node.getBoundingClientRect();
            const geometry = deep
              ? [
                  rect.left + scrollX,
                  rect.top + scrollY,
                  rect.width,
                  rect.height,
                ].map(Math.round)
              : [];
            return [
              node.localName,
              ...geometry,
              ...props.map((prop) => css.getPropertyValue(prop)),
            ];
          }),
      ),
    );
  }
  for (const selector of check.protectedTargets ?? [])
    locked[selector] = lock(selector, Object.keys(profiles), true);
  if (check.locks?.length)
    for (const selector of new Set(check.parts ?? [check.selector]))
      if (!Object.hasOwn(locked, selector))
        locked[selector] = lock(selector, check.locks, false);
  const controls = Array.from(
    document.querySelectorAll<HTMLElement>(actionable),
  ).filter((el) => !el.closest(internal));
  const sizes = [...(root ? [root] : []), ...controls].map((el) => {
    const r = el.getBoundingClientRect();
    const live = visible(el);
    return {
      tag: el.localName,
      live,
      out: live ? Math.max(0, -r.left, r.right - innerWidth) : 0,
    };
  });
  const text = root
    ? [root, ...root.querySelectorAll<HTMLElement>("*")]
        .filter(
          (el) =>
            el instanceof HTMLElement &&
            !el.closest(skipped) &&
            Array.from(el.childNodes).some(
              (node) =>
                node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
            ),
        )
        .slice(0, 180)
    : [];
  const ratios = text.map((el, index) => {
    const css = getComputedStyle(el),
      size = parseFloat(css.fontSize);
    return {
      index,
      tag: el.localName,
      live: visible(el),
      ratio: contrast(el),
      threshold:
        size >= 24 || (size >= 18.67 && Number(css.fontWeight) >= 700)
          ? 3
          : 4.5,
    };
  });
  const selected = root?.querySelector<HTMLElement>(
    ":scope > button:is([aria-pressed=true],[aria-selected=true])",
  );
  const style = selected ? getComputedStyle(selected) : null;
  const selectedStyle = style
    ? {
        color: rgb(style.color),
        background: rgb(style.backgroundColor),
        radius: parseFloat(style.borderTopLeftRadius) || 0,
        shadow: style.boxShadow,
        border: style.borderBottomWidth,
        weight: style.fontWeight,
      }
    : null;
  return {
    selectedStyle,
    scope:
      root?.getAttribute("data-uil-scope")?.match(/^u[0-9a-f]{10}$/)?.[0] ??
      null,
    appearance: lock(check.selector, Object.keys(profiles), true),
    styleRevision:
      root && root.hasAttribute("data-uil-scope")
        ? (getComputedStyle(root)
            .getPropertyValue("--uil-source-revision")
            .trim()
            .match(/^[a-f0-9]{20}$/)?.[0] ?? null)
        : null,
    matches: targets.length,
    visible: !!root && visible(root),
    sizes,
    ratios,
    locked,
    overflow: Math.max(
      0,
      document.documentElement.scrollWidth - innerWidth,
      root ? root.scrollWidth - root.clientWidth : 0,
    ),
    motion: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "reduce"
      : "no-preference",
    viewport: { width: innerWidth, height: innerHeight },
    steps: !!document.querySelector("form[data-uil-step]"),
    tested: ratios.filter((r) => r.ratio != null).length,
    unknown: ratios.filter((r) => r.live && r.ratio == null).length,
  };
}

export type AuditSnapshot = ReturnType<typeof auditSurface>;
export function compareAudit(before: AuditSnapshot, after: AuditSnapshot) {
  const issues: string[] = [];
  if (
    before.motion !== after.motion ||
    before.viewport.width !== after.viewport.width ||
    before.viewport.height !== after.viewport.height
  )
    issues.push("比较视口或动效模式不一致");
  if (
    before.matches !== 1 ||
    after.matches !== 1 ||
    (!after.visible && before.visible && !after.steps)
  )
    issues.push("无法唯一定位原控件");
  if (
    after.overflow > before.overflow + 1 ||
    after.sizes.some(
      (row, i) => row.live && row.out > (before.sizes[i]?.out ?? 0) + 1,
    )
  )
    issues.push("新增横向溢出");
  if (
    !after.steps &&
    (after.sizes.length < before.sizes.length ||
      before.sizes.some((row, i) => row.live && !after.sizes[i]?.live))
  )
    issues.push("原有控件被隐藏");
  for (const [selector, value] of Object.entries(before.locked))
    if (!value || value !== after.locked[selector])
      issues.push("锁定部件发生变化 " + selector);
  if (
    !after.steps &&
    before.ratios.some(
      (row, i) => row.ratio != null && after.ratios[i]?.ratio == null,
    )
  )
    issues.push("候选使原本可测的文字无法核对");
  const low = after.ratios.filter(
    (row, i) =>
      row.ratio != null &&
      row.ratio < row.threshold &&
      row.ratio < (before.ratios[i]?.ratio ?? 21) - 0.05,
  );
  if (low.length) issues.push(low.length + " 处文字对比度降低且不足");
  return {
    issues,
    tested: after.tested,
    unknown: after.unknown,
    locksChecked: true,
  };
}
