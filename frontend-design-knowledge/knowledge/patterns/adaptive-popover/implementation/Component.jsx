import React, { useState, useRef } from "react";
import {
  useFloating,
  offset,
  flip,
  shift,
  arrow,
  size,
  autoUpdate,
  useClick,
  useDismiss,
  useRole,
  useInteractions,
  FloatingPortal,
  FloatingFocusManager,
  FloatingArrow,
} from "@floating-ui/react";
import "../../../shared/phase-two.css";
import "./styles.css";
export default function AdaptivePopover({ fixedCoordinates = false }) {
  const [open, setOpen] = useState(false),
    [moved, setMoved] = useState(false),
    [selection, setSelection] = useState("暂无选择"),
    [readout, setReadout] = useState(0),
    [query, setQuery] = useState("");
  const tip = useRef(null),
    initial = useRef(null),
    measurements = useRef(0),
    root = useRef(null);
  const { refs, floatingStyles, context, placement } = useFloating({
    open: open && !fixedCoordinates,
    onOpenChange: (value, event, reason) => {
      setOpen(value);
      if (!value && reason === "escape-key")
        queueMicrotask(() => refs.domReference.current?.focus());
    },
    placement: "bottom-start",
    strategy: "fixed",
    middleware: [
      offset(10),
      flip({ padding: 12 }),
      shift({ padding: 12 }),
      arrow({ element: tip, padding: 8 }),
      size({
        padding: 12,
        apply({ availableHeight, availableWidth, elements }) {
          Object.assign(elements.floating.style, {
            maxHeight: Math.min(320, Math.max(80, availableHeight)) + "px",
            maxWidth: Math.max(180, Math.min(340, availableWidth)) + "px",
          });
        },
      }),
    ],
    whileElementsMounted: (reference, floating, update) =>
      autoUpdate(
        reference,
        floating,
        () => {
          measurements.current++;
          if (root.current)
            root.current.dataset.measurements = measurements.current;
          update();
        },
        { animationFrame: true },
      ),
  });
  const click = useClick(context),
    dismiss = useDismiss(context, {
      outsidePress: (event) =>
        !(
          root.current?.contains(event.target) &&
          event.target.closest(".p2-controls")
        ),
    }),
    role = useRole(context, { role: "dialog" }),
    { getReferenceProps, getFloatingProps } = useInteractions([
      click,
      dismiss,
      role,
    ]);
  const items = Array.from({ length: 18 }, (_, i) => i).filter((i) =>
    `项目 ${i + 1} · 设计与工程协作`.includes(query),
  );
  const body = (
    <>
      <h3>选择项目</h3>
      <label>
        搜索名单
        <input
          ref={initial}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="本地演示，无网络请求"
        />
      </label>
      <div className="p2-popover-list">
        {items.map((i) => (
          <button
            key={i}
            onClick={() => {
              setSelection("项目 " + (i + 1));
              setOpen(false);
            }}
          >
            项目 {i + 1} · 设计与工程协作
          </button>
        ))}
        {!items.length && <p role="status">没有匹配项目</p>}
      </div>
      <button onClick={() => setOpen(false)}>关闭名单</button>
    </>
  );
  return (
    <section ref={root} className="p2-popover-demo" data-measurements="0">
      <div className="p2-controls">
        <button onClick={() => setMoved((v) => !v)}>移动锚点</button>
        <button onClick={() => setReadout(measurements.current)}>
          读取定位次数
        </button>
      </div>
      <div className="p2-popover-outer">
        <div className="p2-popover-inner">
          <p>外层与内层都可滚动。把入口移到边缘，打开后滚动或调整窗口。</p>
          <div
            className="p2-anchor-space"
            style={{ paddingLeft: moved ? "65%" : "8%" }}
          >
            {fixedCoordinates ? (
              <button
                ref={refs.setReference}
                className="primary"
                onClick={() => setOpen((v) => !v)}
              >
                打开项目名单
              </button>
            ) : (
              <button
                ref={refs.setReference}
                className="primary"
                {...getReferenceProps()}
              >
                打开项目名单
              </button>
            )}
            {fixedCoordinates && open && (
              <div
                className="p2-fixed-popover"
                role="dialog"
                aria-label="固定坐标项目名单"
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setOpen(false);
                    refs.domReference.current?.focus();
                  }
                }}
              >
                {body}
              </div>
            )}
          </div>
          <p>继续向下滚动到容器底部。</p>
        </div>
      </div>
      {open && !fixedCoordinates && (
        <FloatingPortal>
          <FloatingFocusManager
            context={context}
            initialFocus={initial}
            modal={false}
            closeOnFocusOut={false}
            returnFocus
          >
            <div
              ref={refs.setFloating}
              style={floatingStyles}
              className="p2-adaptive-popover"
              data-placement={placement}
              {...getFloatingProps({ "aria-label": "自适应项目名单" })}
            >
              <FloatingArrow
                ref={tip}
                context={context}
                fill="white"
                stroke="#cbd9d0"
              />
              <div className="p2-adaptive-content">{body}</div>
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
      <output className="p2-metrics">
        {selection} · 定位次数快照 {readout} ·{" "}
        {fixedCoordinates ? "固定坐标，不跟随" : placement}
      </output>
      <p className="p2-note">
        关闭后重新读取次数；正常实现卸载 autoUpdate，滚动与缩放不再触发定位。
      </p>
    </section>
  );
}
