import React, { useState, useRef, useLayoutEffect, useId } from "react";
import {
  useFloating,
  autoUpdate,
  flip,
  shift,
  offset,
  useDismiss,
  useInteractions,
  FloatingFocusManager,
} from "@floating-ui/react";
import "./styles.css";
const corners = ["左上", "右上", "左下", "右下"];
export default function Anchors() {
  const board = useRef(),
    id = useId(),
    [active, set] = useState(null),
    [locked, lock] = useState([false, false, false, false]);
  const edge = { boundary: board.current, padding: 6 };
  const { refs, floatingStyles, context, placement, isPositioned } =
    useFloating({
      open: active !== null,
      onOpenChange: (open) => {
        if (!open) set(null);
      },
      placement: active < 2 ? "top" : "bottom",
      middleware: [offset(5), flip(edge), shift(edge)],
      whileElementsMounted: autoUpdate,
    });
  const { getFloatingProps } = useInteractions([useDismiss(context)]);
  const [origin, setOrigin] = useState("center");
  useLayoutEffect(() => {
    if (isPositioned) {
      const a = refs.reference.current.getBoundingClientRect(),
        b = refs.floating.current.getBoundingClientRect();
      setOrigin(
        a.x +
          a.width / 2 -
          b.x +
          "px " +
          (placement.startsWith("top") ? "100%" : "0%"),
      );
    }
  }, [isPositioned, floatingStyles.transform, placement]);
  return (
    <div className="aa-board" ref={board}>
      {corners.map((corner, i) => (
        <button
          className="aa-anchor"
          key={corner}
          aria-label={corner + "图层操作"}
          aria-expanded={active === i}
          aria-controls={active === i ? id : undefined}
          onClick={(e) => {
            refs.setReference(e.currentTarget);
            set(active === i ? null : i);
          }}
        >
          {locked[i] ? "◆" : "◇"} <span>0{i + 1}</span> ···
        </button>
      ))}
      <strong>图层画布</strong>
      {active !== null && (
        <FloatingFocusManager context={context} modal={false}>
          <div
            ref={refs.setFloating}
            style={{
              ...floatingStyles,
              visibility: isPositioned ? "visible" : "hidden",
            }}
            {...getFloatingProps({
              role: "dialog",
              "aria-label": "图层操作",
              id,
            })}
          >
            {isPositioned && (
              <div className="aa-menu" style={{ transformOrigin: origin }}>
                <small>图层 0{active + 1}</small>
                <button
                  autoFocus
                  onClick={() => {
                    lock(locked.map((v, i) => (i === active ? !v : v)));
                    set(null);
                  }}
                >
                  {locked[active] ? "解锁图层" : "锁定图层"}
                </button>
              </div>
            )}
          </div>
        </FloatingFocusManager>
      )}
    </div>
  );
}
