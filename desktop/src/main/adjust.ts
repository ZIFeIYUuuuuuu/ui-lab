import { springSamples } from "../shared/spring";
import type { Adjustments } from "../shared/contracts";
import type { HostView } from "./host-view";
const properties = {
  radius: "border-radius",
  size: "font-size",
  spacing: "letter-spacing",
  padding: "padding-inline",
  gap: "gap",
  color: "color",
  background: "background-color",
  duration: "transition-duration",
  easing: "transition-timing-function",
};
export function adjustmentCSS(
  selector: string,
  values: Adjustments,
  live = false,
) {
  const basic: string[] = [],
    motion: string[] = [];
  for (const [key, value] of Object.entries(values)) {
    if (value == null) continue;
    if (!Object.hasOwn(properties, key)) continue;
    const prop = properties[key as keyof typeof properties];
    const unit =
      typeof value === "number" ? (key === "duration" ? "ms" : "px") : "";
    const declaration =
      prop +
      ":" +
      (value === "spring"
        ? "linear(" + springSamples(values).join(",") + ")"
        : value) +
      unit +
      (live ? " !important" : "") +
      ";";
    (prop.startsWith("transition") ? motion : basic).push(declaration);
  }
  const target = live ? selector : selector.repeat(3);
  const behavior = target + ", " + target + " > button";
  return (
    (basic.length ? target + "{" + basic.join("") + "}" : "") +
    (motion.length
      ? "@media (prefers-reduced-motion: no-preference){" +
        behavior +
        "{" +
        motion.join("") +
        "}}@media (prefers-reduced-motion: reduce){" +
        behavior +
        "{transition-duration:0s;}}"
      : "")
  );
}
export class AdjustmentPreview {
  private sheet?: { view: HostView; key: string };
  async reset() {
    const sheet = this.sheet;
    this.sheet = undefined;
    if (sheet && !sheet.view.wc.isDestroyed())
      await sheet.view.wc.removeInsertedCSS(sheet.key);
  }
  async update(view: HostView, selector: string, values: Adjustments) {
    const css = adjustmentCSS(selector, values, true);
    if (!css) return this.reset();
    const key = await view.wc.insertCSS(css, { cssOrigin: "user" });
    await this.reset();
    this.sheet = { view, key };
  }
}
