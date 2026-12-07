import React, {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
  FloatingPortal,
} from "@floating-ui/react";
import "./tooltip.css";

const labels = [
  ["N", "原寸"],
  ["M", "放大"],
  ["F", "适配"],
];

function Tooltip({ active, identity, refs, tipId }) {
  const [tooltip, setTooltip] = useState(null);
  useLayoutEffect(() => {
    if (active === null || !tooltip) return;
    const anchor = refs.current[active];
    const floating = tooltip;
    let cancelled = false;
    const update = () =>
      computePosition(anchor, floating, {
        strategy: "fixed",
        placement: "top",
        middleware: [offset(9), flip(), shift({ padding: 9 })],
      }).then(({ x, y }) => {
        if (!cancelled)
          Object.assign(floating.style, {
            left: x + "px",
            top: y + "px",
            visibility: "visible",
          });
      });
    const cleanup = autoUpdate(anchor, floating, update);
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [active, refs, tooltip]);
  return (
    <FloatingPortal>
      <div
        className="qtip-tooltip"
        data-shell={identity}
        id={tipId}
        role="tooltip"
        ref={setTooltip}
      >
        {labels[active][1]} · {labels[active][0]}
      </div>
    </FloatingPortal>
  );
}

function useOwners() {
  const [mouse, setMouse] = useState(null);
  const [focus, setFocus] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const active = dismissed ? null : (mouse ?? focus);
  function key(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      setDismissed(true);
    }
  }
  return {
    active,
    focus,
    mouse,
    key,
    setMouse,
    setFocus,
    activate() {
      setDismissed(false);
    },
  };
}

export function AnchoredSharedTip({ avoid }) {
  const owners = useOwners(),
    uid = useId(),
    refs = useRef([]);
  const leave = useRef(0);
  useEffect(() => () => clearTimeout(leave.current), []);
  return (
    <>
      <p>
        从第一个工具滑向下一个，再 Tab 并按
        Escape。检查跟随锚点的提示外壳及键盘。
      </p>
      <div
        className="fn-row"
        role="group"
        aria-label="工具图标提示"
        onKeyDown={owners.key}
        onPointerLeave={() => {
          clearTimeout(leave.current);
          leave.current = setTimeout(
            () => owners.setMouse(null),
            avoid ? 0 : 160,
          );
        }}
      >
        {labels.map(([icon, name], i) => (
          <button
            type="button"
            key={icon}
            ref={(node) => {
              refs.current[i] = node;
            }}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") {
                clearTimeout(leave.current);
                owners.activate();
                owners.setMouse(i);
              }
            }}
            onFocus={() => {
              owners.activate();
              owners.setFocus(i);
            }}
            onBlur={() => owners.setFocus(null)}
            aria-label={name}
            aria-describedby={owners.active === i ? uid : undefined}
            onClick={() => {
              owners.activate();
              owners.setFocus(i);
            }}
          >
            {icon}
          </button>
        ))}
      </div>
      {owners.active !== null && (
        <Tooltip
          active={owners.active}
          key={avoid ? owners.active : "shared"}
          identity={avoid ? `tool-${owners.active}` : "shared"}
          refs={refs}
          tipId={uid}
        />
      )}
      <output>
        {owners.active === null
          ? "提示关闭"
          : `当前锚点 · ${labels[owners.active][1]}`}
      </output>
    </>
  );
}
