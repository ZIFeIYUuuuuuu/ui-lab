// In the desktop client this object remains in an isolated Chromium execution
// context. Neither the page nor the shell receives access to its methods.
function createPreviewController() {
  let release: (() => void) | undefined;
  function clear() {
    release?.();
    release = undefined;
  }

  // Observe only trusted activations on action controls in this isolated view.
  // No key values, labels, inputs, coordinates or screenshot pixels are stored.
  const activity = new WeakMap<
    Element,
    { click: number; keyboard: number; drag: number; changes: number }
  >();
  const counts = (el: Element) => {
    let c = activity.get(el);
    if (!c) {
      c = { click: 0, keyboard: 0, drag: 0, changes: 0 };
      activity.set(el, c);
    }
    return c;
  };
  const protectedFields =
    "input,textarea,select,[contenteditable],[role=textbox],[data-private]";
  const groupSelector = ":scope>button,:scope>[role=tab]";
  function observe(el: Element) {
    const buttons = [...el.querySelectorAll<HTMLElement>(groupSelector)];
    const marked = buttons.filter((b) =>
      b.matches("[aria-pressed],[aria-selected]"),
    );
    const activations = el.querySelectorAll(
      "button,a[href],summary,[role=button],[role=tab]",
    );
    const role = el.getAttribute("role") || "";
    const tags = Array.from(el.children)
      .filter((e) => !e.hasAttribute("data-uil-owned"))
      .map((e) => e.localName);
    return {
      role: /^(?:tab|tablist|button|group|navigation|link|toolbar|list|listitem|dialog|alertdialog|status|slider|region|grid|radiogroup|radio|menu|menuitem)$/.test(
        role,
      )
        ? role
        : "",
      buttons: buttons.length,
      marked: marked.length,
      selected: marked.filter((b) =>
        b.matches('[aria-selected="true"],[aria-pressed="true"]'),
      ).length,
      disabled: buttons.filter((b) =>
        b.matches(':disabled,[aria-disabled="true"]'),
      ).length,
      focusable: [...activations, el].filter(
        (n) =>
          n instanceof HTMLElement &&
          n.tabIndex >= 0 &&
          !n.matches(':disabled,[inert],[aria-hidden="true"]'),
      ).length,
      controls: activations.length,
      links: el.querySelectorAll("a[href]").length,
      multiselect: el.matches(
        "[aria-multiselectable=true],[role=toolbar],[role=listbox]",
      ),
      wraps:
        buttons.length > 1 &&
        buttons.some(
          (b) =>
            Math.abs(
              b.getBoundingClientRect().top -
                buttons[0]!.getBoundingClientRect().top,
            ) > 6,
        ),
      overflow: el.scrollWidth > el.clientWidth + 1,
      modal: el.matches(
        "dialog,[role=dialog],[role=alertdialog],[aria-modal=true]",
      ),
      trigger:
        el.matches("[aria-haspopup=dialog],[aria-controls]") ||
        !!el.querySelector("[aria-haspopup=dialog],[aria-controls]"),
      editable:
        !!el.closest(protectedFields) || !!el.querySelector(protectedFields),
      insideLink: !!el.parentElement?.closest("button,a[href],[role=button]"),
      nested:
        !!el.querySelector(
          "a button,button a,[role=button] a,a [role=button]",
        ) ||
        (!!el.closest("article,[role=listitem]") && activations.length > 1),
      activeSlots: [...new Set(tags)].slice(0, 18),
      events: { ...counts(el) },
      reduced: matchMedia("(prefers-reduced-motion:reduce)").matches,
      classes: [...el.classList]
        .filter(
          (key) =>
            /^[a-zA-Z_][\w-]{0,68}$/.test(key) &&
            !/(?:token|password|secret|credential|private|auth)/i.test(key),
        )
        .slice(0, 8),
    };
  }
  let pressedAt:
    { control: Element; x: number; y: number; id: number } | undefined;
  function activate(e: Event) {
    if (
      !e.isTrusted ||
      !(e.target instanceof Element) ||
      e.target.closest(protectedFields)
    )
      return;
    const control = e.target.closest(
      "button,[role=tab],summary,a[href],[role=button]",
    );
    if (!control) return;
    if (e.type === "pointerdown" && e instanceof PointerEvent) {
      pressedAt = { control, x: e.clientX, y: e.clientY, id: e.pointerId };
      return;
    }
    let key: "drag" | "keyboard" | "click";
    if (e.type === "pointerup" && e instanceof PointerEvent) {
      const start = pressedAt;
      pressedAt = undefined;
      if (
        !start ||
        start.id !== e.pointerId ||
        Math.hypot(e.clientX - start.x, e.clientY - start.y) < 4
      )
        return;
      key = "drag";
    } else if (e.type === "keydown" && e instanceof KeyboardEvent) {
      if (
        ![" ", "Enter", "ArrowLeft", "ArrowRight", "Home", "End"].includes(
          e.key,
        )
      )
        return;
      key = "keyboard";
    } else if (e.type === "click") key = "click";
    else return;
    for (const item of new Set([
      control,
      control.parentElement,
      control.closest("article,li,nav,dialog,[role=tablist],[role=toolbar]"),
    ])) {
      if (item) counts(item)[key]++;
    }
  }
  for (const type of ["pointerdown", "pointerup", "click", "keydown"])
    document.addEventListener(type, activate, true);
  document.addEventListener(
    "pointercancel",
    () => {
      pressedAt = undefined;
    },
    true,
  );
  const observer = new MutationObserver((changes) => {
    const changed = new Set<Element>();
    for (const change of changes) {
      const item = change.target;
      if (!(item instanceof Element) || item.closest(protectedFields)) continue;
      if (!item.matches("button,summary,[role=tab],dialog,[role=button]"))
        continue;
      if (item.getAttribute(change.attributeName!) === change.oldValue)
        continue;
      changed.add(item);
      if (item.parentElement) changed.add(item.parentElement);
    }
    for (const item of changed) if (activity.has(item)) counts(item).changes++;
  });
  observer.observe(document, {
    attributes: true,
    attributeFilter: ["aria-pressed", "aria-selected", "aria-expanded", "open"],
    attributeOldValue: true,
    subtree: true,
  });

  function identifyTarget(input: Node) {
    const node = input instanceof Element ? input : input.parentElement;
    if (!node) throw Error("请选取可见部件");
    const element =
      node.closest<HTMLElement>("button,a,[role=button],summary") ??
      (node instanceof HTMLElement ? node : node.parentElement);
    if (!element || element.closest("[data-uil-owned],nextjs-portal"))
      throw Error("请选取宿主控件");
    const selector = identify(element);
    if (!selector || document.querySelectorAll(selector).length !== 1)
      throw Error("请选取可唯一定位的元素");
    const items = inspect(true);
    const target = items.get(element);
    const bounds = element.getBoundingClientRect();
    const css = getComputedStyle(element);
    const parents = Array.from(items)
      .filter(([parent]) => parent !== element && parent.contains(element))
      .map(([, item]) => item)
      .reverse();
    const fallback = {
      role: element.matches("button,[role=button]") ? "button" : "section",
      selector,
      tag: element.localName,
      parts: { self: selector },
      controls: {
        buttons: element.querySelectorAll("button").length,
        inputs: element.querySelectorAll("input,textarea").length,
        links: element.querySelectorAll("a").length,
      },
      ancestors: parents.map((item) => item.selector),
      inside: [selector],
    };
    // Describe the control without sending host text or form labels to the model.
    const siblings = Array.from(element.parentElement?.children ?? []).filter(
      (item) => item.localName === element.localName,
    );
    const role = target?.role ?? fallback.role;
    const baseLabel = labelFor[role] ?? element.localName;
    const ordinal =
      siblings.length > 1
        ? " " + (siblings.indexOf(element) + 1) + " / " + siblings.length
        : "";
    const groupLabel = target?.groupKind
      ? motionGroups[target.groupKind as keyof typeof motionGroups]?.label
      : null;
    return {
      ...(target ?? fallback),
      observed: observe(element),
      pressed:
        element.querySelectorAll(
          ":scope > button[aria-pressed],:scope > button[aria-selected]",
        ).length === element.querySelectorAll("button").length &&
        !element.matches('[aria-multiselectable="true"],[role=toolbar]')
          ? element.querySelectorAll(
              ':scope > button[aria-pressed="true"],:scope > button[aria-selected="true"]',
            ).length
          : 0,
      parentPath: element.parentElement
        ? identify(element.parentElement) +
          " > " +
          element.localName +
          (siblings.length > 1
            ? ":nth-of-type(" + (siblings.indexOf(element) + 1) + ")"
            : "")
        : undefined,
      label: groupLabel ?? baseLabel + ordinal,
      parentGroups: parents
        .filter(
          (item) =>
            !!item.motionSlot ||
            item.role === "methods" ||
            item.role === "list",
        )
        .map((item) => ({
          selector: item.selector,
          role: item.role,
          groupKind:
            item.groupKind ??
            (item.role === "methods" ? "segments" : undefined),
        })),
      bounds: {
        x: bounds.x,
        y: bounds.y,
        width: bounds.width,
        height: bounds.height,
      },
      computed: {
        color: css.color,
        background: css.backgroundColor,
        font: css.fontSize,
        spacing: css.letterSpacing,
        duration: String(Math.round(parseFloat(css.transitionDuration) * 1000)),
        weight: css.fontWeight,
        radius: css.borderRadius,
        padding: css.padding,
        display: css.display,
        gap: css.gap,
      },
    };
  }
  function pick(selector: string) {
    const matches = document.querySelectorAll(selector);
    if (matches.length !== 1) throw Error("页面结构已变化，请重新拾取");
    return identifyTarget(matches[0]);
  }
  function preview(check: PreviewCheck, designs: Design[]) {
    clear();
    try {
      const quality = inspectDesign(check, designs, () => {
        release = present(designs, true);
      });
      if (quality.issues.length) clear();
      return quality;
    } catch (error) {
      clear();
      throw error;
    }
  }
  const held = new Set<Animation>();
  const media = new Set<HTMLMediaElement>();
  return {
    layoutAreas(
      rect: { x: number; y: number; width: number; height: number } | null,
      only: string,
    ) {
      // No text, field values, markup, arbitrary attributes or image URLs.
      const candidates = only
        ? document.querySelectorAll<HTMLElement>(only)
        : document.querySelectorAll<HTMLElement>(
            "main,header,aside,footer,nav,section,article,figure,[role=main],[role=navigation],[role=group],[role=toolbar],[role=tablist],[role=status],div[class],h1,h2,p[class],button,a[class],label[class]",
          );
      const seen = new Set<string>();
      const included = [];
      for (const element of candidates) {
        if (included.length >= 96) break;
        if (
          element.closest(
            "[data-uil-owned],nextjs-portal,[hidden],[inert],[data-private],[role=textbox],input,select,textarea,[contenteditable]",
          ) ||
          !element.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          })
        )
          continue;
        const b = element.getBoundingClientRect();
        if (b.width < 8 || b.height < 8 || b.right <= 0 || b.left >= innerWidth)
          continue;
        const x = b.left / innerWidth,
          y = b.top / innerHeight,
          w = b.width / innerWidth,
          h = b.height / innerHeight;
        if (rect) {
          const overlap =
            Math.max(
              0,
              Math.min(x + w, rect.x + rect.width) - Math.max(x, rect.x),
            ) *
            Math.max(
              0,
              Math.min(y + h, rect.y + rect.height) - Math.max(y, rect.y),
            );
          if (overlap < 0.88 * w * h) continue;
        }
        const selector = identify(element);
        if (
          !selector ||
          selector.length > 320 ||
          seen.has(selector) ||
          (!only &&
            (selector.includes(":nth-of-type(") ||
              selector.includes(":has(") ||
              selector.includes("[data-")))
        )
          continue;
        if (document.querySelectorAll(selector).length !== 1) continue;
        const tag = element.localName;
        const children = Array.from(element.children)
          .filter(
            (c) =>
              c.getClientRects().length &&
              !c.matches("script,style,nextjs-portal,[data-uil-owned]"),
          )
          .map((c) => c.localName);
        const header =
          tag === "header" ||
          tag === "nav" ||
          tag === "footer" ||
          tag === "aside";
        const structural = [
          "section",
          "main",
          "aside",
          "header",
          "nav",
          "footer",
          "article",
          "figure",
        ].includes(tag);
        const isGroup =
          element.matches("[role=group],[role=tablist],[role=toolbar]") ||
          !!element.querySelector(":scope>button[aria-pressed]");
        if (
          !only &&
          !rect &&
          !structural &&
          !isGroup &&
          tag !== "h1" &&
          !element.matches("[role=status]") &&
          !(tag === "div" && w > 0.28 && b.height > 38 && children.length >= 2)
        )
          continue;
        if (!only && !rect && element.closest("article,li") && !structural)
          continue;
        const css = getComputedStyle(element);
        const parent = element.parentElement
          ? identify(element.parentElement)
          : "";
        const kind =
          tag === "aside"
            ? "侧栏"
            : tag === "nav"
              ? "导航"
              : tag === "header"
                ? "页头"
                : tag === "footer"
                  ? "页脚"
                  : tag === "main"
                    ? "主体"
                    : tag === "h1"
                      ? "标题"
                      : isGroup
                        ? "选项组"
                        : element.matches("[role=status]")
                          ? "状态"
                          : children.includes("form")
                            ? "表单容器"
                            : children.includes("main")
                              ? "页面容器"
                              : children.length > 10
                                ? "内容列表"
                                : tag === "section"
                                  ? "内容分区"
                                  : tag === "button"
                                    ? "按钮"
                                    : "内容块";
        const split =
          (b.width >= 800 &&
            children.length >= 4 &&
            children.every((t) => t === "article")) ||
          (children.length >= 2 &&
            children.length <= 8 &&
            !isGroup &&
            ((tag === "header" && b.width >= 640 && children.includes("h1")) ||
              (children.includes("form") &&
                element.parentElement!.clientWidth >= 840 &&
                tag !== "main") ||
              (b.width >= 680 &&
                ["article", "section", "div"].includes(tag) &&
                !children.includes("main") &&
                !children.includes("header") &&
                !children.includes("footer") &&
                css.position !== "fixed")));
        const rank =
          Number(structural) * 45 +
          Number(header) * 10 +
          Number(split) * 35 +
          Number(isGroup) * 24 +
          Number(children.includes("main")) * 65 +
          Number(tag === "h1") * 11 +
          Math.min(12, w * h * 10);
        seen.add(selector);
        included.push({
          selector,
          kind,
          tag,
          children: children.slice(0, 16),
          display: css.display,
          parent,
          split,
          rank,
          rect: { x, y, width: w, height: h },
          surface: css.backgroundColor,
          ink: css.color,
          radius: parseFloat(css.borderTopLeftRadius) || 0,
          size: parseFloat(css.fontSize) || 0,
          inset: parseFloat(css.paddingInlineStart) || 0,
          gap: parseFloat(css.gap) || 0,
        });
      }
      return {
        path: location.pathname + location.hash,
        areas: included.sort((a, b) =>
          rect
            ? b.rect.width * b.rect.height - a.rect.width * a.rect.height
            : b.rank - a.rank,
        ),
      };
    },
    reviewFrame() {
      const width = innerWidth,
        height = innerHeight;
      const spots: {
        id: string;
        label: string;
        x: number;
        y: number;
        w: number;
        h: number;
        level: number;
      }[] = [];
      const seen = new Set<string>();
      const modal = Array.from(
        document.querySelectorAll<HTMLElement>(
          "dialog[open],[role=dialog],[aria-modal=true]",
        ),
      )
        .filter((el) => el.checkVisibility())
        .at(-1);
      const root = modal ?? document.body;
      for (const el of [
        root,
        ...root.querySelectorAll<HTMLElement>(
          "h1,h2,h3,h4,p,span,a,button,[role=button],summary,section,article,li,div,img,nav,header,aside,footer,main,label,canvas,video,figure,figcaption,[data-studio-id]",
        ),
      ]) {
        if (spots.length > 500) break;
        if (
          el.closest(
            "nextjs-portal,[data-private],[data-uil-owned],input,select,textarea,[contenteditable],[role=textbox],script,style",
          ) ||
          !el.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          })
        )
          continue;
        const node =
          el.closest<HTMLElement>("button,a,summary,[role=button]") ?? el;
        const b = node.getBoundingClientRect();
        if (
          b.width < 4 ||
          b.height < 4 ||
          b.bottom < 0 ||
          b.top >= height ||
          b.right < 0 ||
          b.left >= width
        )
          continue;
        const id = identify(node);
        if (
          !id ||
          id.length > 320 ||
          seen.has(id) ||
          document.querySelectorAll(id).length !== 1
        )
          continue;
        const top = document.elementFromPoint(
          Math.max(0, Math.min(width - 1, b.x + b.width / 2)),
          Math.max(0, Math.min(height - 1, b.y + b.height / 2)),
        );
        if (!top || !node.contains(top)) continue;
        seen.add(id);
        let level = 0;
        for (let p = node.parentElement; p; p = p.parentElement) level++;
        const label = node.localName;
        spots.push({
          id,
          label,
          x: b.x / width,
          y: b.y / height,
          w: b.width / width,
          h: b.height / height,
          level,
        });
      }
      spots.sort((a, b) => b.level - a.level || a.w * a.h - b.w * b.h);
      spots.push({
        id: "@page",
        label: "页面位置",
        x: -scrollX / width,
        y: -scrollY / height,
        w: Math.max(width, document.documentElement.scrollWidth) / width,
        h: Math.max(height, document.documentElement.scrollHeight) / height,
        level: -1,
      });
      return {
        width,
        height,
        scrollX,
        scrollY,
        spots,
        path: location.pathname + location.hash,
      };
    },
    reviewPause(freeze: boolean) {
      if (freeze) {
        for (const a of document.getAnimations())
          if (a.playState === "running") {
            a.pause();
            held.add(a);
          }
        for (const video of document.querySelectorAll<HTMLMediaElement>(
          "video,audio",
        ))
          if (!video.paused) {
            video.pause();
            media.add(video);
          }
      } else {
        for (const a of held) if (a.playState === "paused") a.play();
        for (const video of media)
          if (video.isConnected) void video.play().catch(() => {});
        held.clear();
        media.clear();
      }
      return { animations: held.size, media: media.size };
    },
    clear,
    pick,
    pointPick(x: number, y: number) {
      const el = document.elementFromPoint(x, y);
      if (!el || el.closest(protectedFields)) throw Error("不可拾取");
      return identifyTarget(el);
    },
    identifyTarget,
    reveal(selector: string) {
      const el = document.querySelector<HTMLElement>(selector);
      if (!el) return;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      el.animate(
        [
          { outline: "3px solid #008765" },
          { outline: "3px solid transparent" },
        ],
        { duration: 1150 },
      );
    },
    survey() {
      const candidates = new Set<HTMLElement>();
      for (const [el, item] of inspect(true))
        if (
          el instanceof HTMLElement &&
          (item.groupKind === "segments" ||
            item.role === "methods" ||
            (item.role === "list" && !el.parentElement?.closest("article,li")))
        )
          candidates.add(el);
      for (const query of [
        "[aria-pressed],[role=tab]",
        "h1,h2",
        "button",
        "a[href]",
        "p,[role=status]",
        "summary",
        "nav,header,footer",
      ]) {
        for (const el of [
          ...document.querySelectorAll<HTMLElement>(query),
        ].slice(0, 3))
          candidates.add(
            query.startsWith("[aria") ? (el.parentElement ?? el) : el,
          );
      }
      const seen = new Set<string>();
      return [...candidates]
        .slice(0, 32)
        .flatMap((el) => {
          if (
            el.closest(
              "nextjs-portal,[data-private],input,textarea,select,[contenteditable],[role=textbox]",
            ) ||
            !el.checkVisibility({
              opacityProperty: true,
              visibilityProperty: true,
            })
          )
            return [];
          const rect = el.getBoundingClientRect();
          if (
            rect.width < 4 ||
            rect.height < 4 ||
            rect.top > innerHeight * 2 ||
            rect.bottom < 0
          )
            return [];
          const selector = identify(el);
          if (!selector || document.querySelectorAll(selector).length !== 1)
            return [];
          const shape = selector.replace(/:nth-of-type\(\d+\)/g, "");
          if (seen.has(shape)) return [];
          seen.add(shape);
          const buttons = el.querySelectorAll(
            ":scope > button,:scope > [role=tab]",
          ).length;
          const group =
            buttons > 1 &&
            el.querySelectorAll(
              ':scope > [aria-pressed="true"],:scope > [aria-selected="true"]',
            ).length === 1 &&
            el.querySelectorAll(
              ":scope > [aria-pressed],:scope > [aria-selected]",
            ).length === buttons &&
            !el.matches('[aria-multiselectable="true"],[role=toolbar]') &&
            !el.querySelector("input,textarea,a");
          const css = getComputedStyle(el);
          const durations = getComputedStyle(
            group ? (el.querySelector("button,[role=tab]") ?? el) : el,
          ).transitionDuration;
          return [
            {
              selector,
              tag: el.localName,
              group,
              buttons,
              width: Math.round(rect.width),
              height: Math.round(rect.height),
              font: parseFloat(css.fontSize),
              transition: Math.round(
                1000 *
                  Math.max(...durations.split(",").map((v) => parseFloat(v))),
              ),
              overflow: Math.max(0, el.scrollWidth - el.clientWidth),
            },
          ];
        })
        .slice(0, 12);
    },
    preview,
    measure: auditSurface,
    compare: compareAudit,
  };
}
