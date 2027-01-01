// auditSurface and compareAudit are imported by the isolated Next preview.
type PreviewCheck = {
  selector: string;
  base: Design[];
  protectedTargets: string[];
  parts?: string[];
  locks?: string[];
};
function inspectDesign(
  check: PreviewCheck,
  designs: Design[],
  mount: () => void,
) {
  const freeze = document.createElement("style");
  // Avoid reading in-flight color transitions in this synchronous switch.
  freeze.textContent =
    "html:root:root:root:root:root *{transition-duration:0s!important;transition-delay:0s!important}";
  try {
    document.head.append(freeze);
    const release = present(check.base, false);
    const before = (() => {
      try {
        return auditSurface(check);
      } finally {
        release();
      }
    })();
    mount();
    const result = compareAudit(before, auditSurface(check));
    for (const design of designs) {
      if (!design.motion) continue;
      const nodes = document.querySelectorAll<HTMLElement>(design.selector);
      if (nodes.length !== 1 || !motionFits(nodes[0], design.motion))
        result.issues.push("交互所需的页面结构已变化");
    }
    return result;
  } finally {
    freeze.remove();
  }
}
