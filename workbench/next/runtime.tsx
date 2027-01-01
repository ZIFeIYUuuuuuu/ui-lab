"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type Design = {
  selector: string;
  css: string;
  route: string;
  behavior?: string;
  motion?: Interaction;
};
function installSteps(el: HTMLElement) {
  const form = el instanceof HTMLFormElement ? el : el.querySelector("form");
  if (!form) throw Error("找不到原表单");
  const inputs = Array.from(
    form.querySelectorAll<HTMLInputElement>("input:not([type=hidden])"),
  );
  const first = inputs[0];
  const fields = inputs.map((input) =>
    Array.from(form.children).find((n) => n.contains(input)),
  );
  if (
    !first ||
    inputs.length !== 2 ||
    !fields[0] ||
    !fields[1] ||
    fields[0] === fields[1]
  )
    throw Error("表单结构变化，请重新确认步骤");
  const submit = form.querySelector<HTMLElement>(
    'button[type="submit"],input[type="submit"],button:not([type])',
  );
  if (!submit) throw Error("找不到原提交入口");
  const forward = document.createElement("button"),
    back = document.createElement("button");
  for (const button of [forward, back]) {
    button.type = "button";
    button.dataset.uilOwned = "true";
  }
  forward.textContent = "下一步　→";
  back.textContent = "←　修改账号";
  forward.className = "uil-continue";
  back.className = "uil-back";
  fields[0].setAttribute("data-uil-identity", "");
  fields[1].setAttribute("data-uil-credential", "");
  submit.setAttribute("data-uil-submit", "");
  fields[0].before(back);
  submit.before(forward);
  let onAccount = true;
  const goto = (account: boolean, focus = true) => {
    onAccount = account;
    form.dataset.uilStep = account ? "identity" : "credential";
    if (focus) {
      const control = account
        ? first
        : fields[1]?.querySelector<HTMLInputElement>("input");
      control?.focus({ preventScroll: false });
    }
  };
  // The second step still submits the actual form through its original handler.
  // No request is issued when advancing; never copy the credentials.
  const next = () => {
    if (first.reportValidity()) goto(false);
  };
  function intercept(e: Event) {
    if (!onAccount) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    next();
  }
  const key = (e: KeyboardEvent) => {
    if (e.key === "Enter" && onAccount && !e.isComposing) {
      intercept(e);
    }
  };
  const observe = new MutationObserver(() => {
    back.disabled = submit.matches(":disabled,[aria-disabled=true]");
    if (!onAccount && first.getAttribute("aria-invalid") === "true") goto(true);
  });
  observe.observe(first, {
    attributes: true,
    attributeFilter: ["aria-invalid"],
  });
  observe.observe(submit, {
    attributes: true,
    attributeFilter: ["disabled", "aria-disabled"],
  });
  forward.addEventListener("click", next);
  back.addEventListener("click", () => goto(true));
  first.addEventListener("keydown", key);
  form.addEventListener("submit", intercept, true);
  goto(true, false);
  return () => {
    observe.disconnect();
    first.removeEventListener("keydown", key);
    form.removeEventListener("submit", intercept, true);
    forward.remove();
    back.remove();
    fields[0]?.removeAttribute("data-uil-identity");
    fields[1]?.removeAttribute("data-uil-credential");
    submit.removeAttribute("data-uil-submit");
    delete form.dataset.uilStep;
  };
}
// MOTION_RUNTIME
function bindInteraction(design: Design) {
  const m = design.motion!;
  const positions: Positions = new Map();
  let current: HTMLElement | undefined, release: (() => void) | undefined;
  const sync = () => {
    const hits = document.querySelectorAll<HTMLElement>(design.selector);
    // An asynchronously mounted sibling may share the class. Keep a live
    // selection on its original node. Never jump to an ambiguous replacement.
    const el =
      current?.isConnected && current.matches(design.selector)
        ? current
        : hits.length === 1
          ? hits[0]
          : undefined;
    if (el === current) return;
    release?.();
    current = el;
    release = el ? animateGroup(el, m, positions) : undefined;
  };
  sync();
  // Application data may mount after hydration or be replaced after a filter.
  const observer = new MutationObserver(sync);
  observer.observe(document.body, { childList: true, subtree: true });
  return () => {
    observer.disconnect();
    positions.clear();
    release?.();
  };
}
function install(design: Design) {
  if (design.behavior === "interaction" && design.motion)
    return bindInteraction(design);
  const { selector, css } = design;
  const matches = document.querySelectorAll<HTMLElement>(selector);
  if (matches.length !== 1) throw Error("目标已变化，请重新选取唯一控件");
  const el = matches[0];
  const sheet = document.createElement("style");
  sheet.dataset.uiLabEffect = selector;
  sheet.textContent = css;
  const reset = design.behavior === "steps" ? installSteps(el) : null;
  document.head.append(sheet);
  const track = css.includes("--uil-x") || css.includes("--uil-px");
  const fine = matchMedia(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  );
  const keys = ["--uil-x", "--uil-y", "--uil-px", "--uil-py"];
  function clear() {
    if (track) keys.forEach((key) => el.style.removeProperty(key));
  }
  function move(event: PointerEvent) {
    if (
      !fine.matches ||
      event.pointerType === "touch" ||
      el.matches(":disabled, [aria-disabled=true]")
    )
      return;
    const b = el.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - b.left) / b.width));
    const y = Math.min(1, Math.max(0, (event.clientY - b.top) / b.height));
    [2 * x - 1, 2 * y - 1, x * 100 + "%", y * 100 + "%"].forEach((value, i) =>
      el.style.setProperty(keys[i], String(value)),
    );
  }
  if (track) {
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", clear);
    el.addEventListener("pointercancel", clear);
    fine.addEventListener("change", clear);
  }
  return () => {
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", clear);
    el.removeEventListener("pointercancel", clear);
    fine.removeEventListener("change", clear);
    clear();
    reset?.();
    sheet.remove();
  };
}
function present(designs: Design[], strict: boolean) {
  const cleanups: Array<() => void> = [];
  try {
    for (const d of designs) {
      if (!strict && document.querySelectorAll(d.selector).length !== 1)
        continue;
      cleanups.push(install(d));
    }
  } catch (error) {
    cleanups.reverse().forEach((stop) => stop());
    throw error;
  }
  return () => cleanups.reverse().forEach((stop) => stop());
}

export default function UiLabEffects() {
  const path = usePathname();
  useEffect(() => {
    // EFFECTS
  }, [path]);
  return null;
}
