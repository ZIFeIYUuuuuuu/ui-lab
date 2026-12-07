import React, { useState } from "react";
import { Drawer } from "vaul";
import "./styles.css";
export default function ScrollDrawer({
  conflict = false,
  closeThreshold = 0.25,
  snapEnabled = true,
}) {
  const [snap, setSnap] = useState(0.55),
    [status, setStatus] = useState("尚未打开");
  return (
    <>
      <Drawer.Root
        snapPoints={snapEnabled ? [0.55, 0.9] : undefined}
        activeSnapPoint={snapEnabled ? snap : undefined}
        setActiveSnapPoint={snapEnabled ? setSnap : undefined}
        fadeFromIndex={snapEnabled ? 1 : undefined}
        closeThreshold={closeThreshold}
        scrollLockTimeout={500}
        onOpenChange={(o) => setStatus(o ? "已打开" : "已关闭")}
        onRelease={(_, o) =>
          setStatus(o ? "已释放，抽屉保留" : "已释放，抽屉关闭")
        }
      >
        <Drawer.Trigger asChild>
          <button className="primary">打开滚动抽屉</button>
        </Drawer.Trigger>
        <p role="status">
          {status} ·{" "}
          {snapEnabled ? `停靠 ${Math.round(Number(snap) * 100)}%` : "无停靠点"}{" "}
          · 距离阈值 {closeThreshold}
        </p>
        <Drawer.Portal>
          <Drawer.Overlay className="drawer-overlay" />
          <Drawer.Content
            className={"scroll-drawer " + (conflict ? "conflict-drawer" : "")}
          >
            <Drawer.Handle aria-label="拖动抽屉把手" />
            <Drawer.Title>滚动与拖动</Drawer.Title>
            <Drawer.Description>
              先滚动正文，再从把手拖动。短距离慢放应复位，快速下甩可关闭。
            </Drawer.Description>
            <div className="drawer-actions">
              {snapEnabled && (
                <button
                  onClick={() => setSnap((s) => (s === 0.55 ? 0.9 : 0.55))}
                >
                  切换停靠点
                </button>
              )}
              <Drawer.Close asChild>
                <button>关闭抽屉</button>
              </Drawer.Close>
            </div>
            <div
              className="scroll-content"
              onScroll={
                conflict
                  ? (e) => {
                      if (e.currentTarget.scrollTop === 0) {
                        e.currentTarget
                          .closest(".conflict-drawer")
                          ?.querySelector("[data-close]")
                          ?.click();
                      }
                    }
                  : undefined
              }
              onTouchMove={
                conflict
                  ? (e) =>
                      e.currentTarget
                        .closest(".conflict-drawer")
                        ?.querySelector("[data-close]")
                        ?.click()
                  : undefined
              }
            >
              <label>
                备注
                <input placeholder="输入后继续滚动" />
              </label>
              {Array.from({ length: 28 }, (_, i) => (
                <p key={i}>
                  {i + 1}.
                  内容滚动独立于面板位移。向上阅读历史记录，回到顶部后再向下拖动。
                </p>
              ))}
            </div>
            <Drawer.Close asChild>
              <button data-close hidden>
                内部关闭
              </button>
            </Drawer.Close>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </>
  );
}
