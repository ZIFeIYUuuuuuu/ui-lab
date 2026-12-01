import React, { useState, useRef, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import "../../../shared/phase-two.css";
import "./styles.css";
export default function DirectDrawer({ inherited = false }) {
  const [open, setOpen] = useState(false),
    [count, setCount] = useState(400),
    [report, setReport] = useState("尚未拖动");
  const panel = useRef(null),
    scope = useRef(null),
    drag = useRef(null),
    frame = useRef(0),
    stats = useRef({ writes: 0, samples: [] });
  function clean() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    panel.current?.style.removeProperty("transform");
    scope.current?.style.removeProperty("--p2-drag-y");
    drag.current = null;
  }
  useEffect(() => () => clean(), []);
  function down(e) {
    if (e.button !== 0) return;
    panel.current.getAnimations().forEach((a) => a.cancel());
    clean();
    drag.current = { id: e.pointerId, y: e.clientY, dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    stats.current = { writes: 0, samples: [] };
  }
  function move(e) {
    if (!drag.current) return;
    drag.current.dy = Math.max(0, e.clientY - drag.current.y);
    if (frame.current) return;
    frame.current = requestAnimationFrame((t) => {
      frame.current = 0;
      if (!drag.current) return;
      const y = drag.current.dy;
      if (inherited) scope.current.style.setProperty("--p2-drag-y", y + "px");
      else panel.current.style.transform = `translate3d(-50%,${y}px,0)`;
      stats.current.writes++;
      stats.current.samples.push(t);
    });
  }
  function end(e, cancelled = false) {
    if (!drag.current) return;
    const dy = drag.current.dy;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    drag.current = null;
    const node = panel.current;
    node?.getAnimations().forEach((a) => a.cancel());
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animation =
      !reduced &&
      node?.animate(
        [
          { transform: `translate3d(-50%,${dy}px,0)` },
          { transform: "translate3d(-50%,0,0)" },
        ],
        { duration: 180, easing: "ease-out" },
      );
    const finish = () => {
      clean();
      setReport(
        `${cancelled ? "取消" : "释放"}：${Math.round(dy)}px；真实样式写入 ${stats.current.writes} 次；内联位移已清理`,
      );
    };
    if (animation) animation.finished.then(finish).catch(() => {});
    else finish();
  }
  return (
    <div className="p2-direct-demo">
      <div className="p2-controls">
        <label>
          后代条数 {count}
          <input
            aria-label="后代条数"
            type="range"
            min="100"
            max="800"
            step="100"
            value={count}
            onChange={(e) => setCount(+e.target.value)}
          />
        </label>
        <Dialog.Root
          open={open}
          onOpenChange={(o) => {
            if (!o) clean();
            setOpen(o);
          }}
        >
          <Dialog.Trigger asChild>
            <button className="primary">打开长列表抽屉</button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="p2-overlay" />
            <div
              ref={scope}
              className={
                inherited ? "p2-long-scope p2-inherited-scope" : "p2-long-scope"
              }
            >
              <Dialog.Content
                ref={panel}
                className="p2-direct-panel"
                onEscapeKeyDown={clean}
              >
                <Dialog.Title>长列表抽屉</Dialog.Title>
                <Dialog.Description>
                  拖动顶部把手，正文独立滚动。释放后复位，关闭由显式控件完成。
                </Dialog.Description>
                <div
                  className="p2-direct-handle"
                  role="button"
                  tabIndex={0}
                  aria-label="拖动长列表把手"
                  onPointerDown={down}
                  onPointerMove={move}
                  onPointerUp={(e) => end(e)}
                  onPointerCancel={(e) => end(e, true)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") clean();
                  }}
                >
                  按住这里上下拖动
                </div>
                <div className="p2-long-list">
                  {Array.from({ length: count }, (_, i) => (
                    <p key={i}>
                      <span>记录 {i + 1}</span> · 同样的内容、视口与输入方式
                    </p>
                  ))}
                </div>
                <Dialog.Close asChild>
                  <button onClick={clean}>关闭长列表</button>
                </Dialog.Close>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
      <output className="p2-metrics" data-report>
        {report}
      </output>
      <p className="p2-note">
        {inherited
          ? "反例更新共同祖先的可继承变量。"
          : "推荐只改被拖动节点的 transform。"}
        写入次数不是 FPS，也不代表目标设备性能结论。
      </p>
    </div>
  );
}
