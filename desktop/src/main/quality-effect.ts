import type { HostView } from "./host-view";
import type { Finding } from "../shared/quality";

// A change to currentColor alone also changes the computed color of a zero-width
// border. Read the painted mechanism and selection state independently.
function sample(selector: string) {
  const root = document.querySelector(selector);
  if (!root || document.querySelectorAll(selector).length !== 1) return null;
  const describe = (el: Element) => {
    const c = getComputedStyle(el);
    return {
      color: c.color,
      paper: c.backgroundColor,
      shadow: c.boxShadow,
      borderWidth: parseFloat(c.borderBottomWidth),
      borderStyle: c.borderBottomStyle,
      borderColor: c.borderBottomColor,
      blockStart: c.paddingBlockStart,
      blockEnd: c.paddingBlockEnd,
      radius: c.borderRadius,
      gap: c.gap,
      font: c.fontSize,
    };
  };
  const selected = root.querySelector(
    ':scope > button:is([aria-pressed="true"],[aria-selected="true"])',
  );
  const other = root.querySelector(
    ':scope > button:is([aria-pressed="false"],[aria-selected="false"])',
  );
  return {
    target: describe(root),
    active: selected ? describe(selected) : null,
    idle: other ? describe(other) : null,
  };
}
type Paint = NonNullable<ReturnType<typeof sample>>;
export async function readPaint(view: HostView, selector: string) {
  await view.settle();
  const value = (await view.wc.executeJavaScriptInIsolatedWorld(1027, [
    { code: "(" + sample.toString() + ")(" + JSON.stringify(selector) + ")" },
  ])) as Paint | null;
  if (!value) throw Error("复核区域已变化");
  return value;
}
export function confirmEffect(before: Paint, after: Paint, changes: Finding[]) {
  const request = changes.map((v) => v.change).join(" ");
  const proof: string[] = [];
  if (
    before.active &&
    /底部.{0,4}(强调线|指示线|标记线|色线)|下划线|底线/.test(request)
  ) {
    const a = after.active;
    const line =
      !!a &&
      a.borderWidth > 0 &&
      !["none", "hidden"].includes(a.borderStyle) &&
      a.borderColor !== "transparent" &&
      a.borderColor !== "rgba(0, 0, 0, 0)" &&
      (a.borderWidth !== before.active.borderWidth ||
        a.borderColor !== before.active.borderColor ||
        a.borderStyle !== before.active.borderStyle);
    const inset =
      a &&
      a.shadow !== before.active.shadow &&
      a.shadow !== after.idle?.shadow &&
      a.shadow.includes("inset") &&
      /0px\s+-[1-9][\d.]*px\s+0px/.test(a.shadow);
    if (!line && !inset)
      throw Error(
        "选中项的底部标记没有实际生效，已停止。请核对宿主样式优先级。",
      );
    proof.push(line ? "下边线已生效" : "选中态底部内阴影已生效");
  }
  return proof;
}
