import React, { useState, useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import "../../../shared/phase-two.css";
import "./styles.css";
export default function PrimitiveFocus({ unmanaged = false }) {
  const [open, setOpen] = useState(false),
    [result, setResult] = useState("尚未保存"),
    [background, setBackground] = useState(0);
  const initial = useRef(null);
  const form = (
    <>
      <h3>文档权限</h3>
      <label>
        名称
        <input ref={initial} defaultValue="设计系统" />
      </label>
      <label>
        可见范围
        <select defaultValue="team">
          <option value="team">团队</option>
          <option value="self">仅自己</option>
        </select>
      </label>
    </>
  );
  return (
    <section className="p2-focus">
      <p className="p2-note">
        用 Tab / Shift+Tab 检查焦点，再 Esc。背景计数器可用于观察焦点是否逃逸。
      </p>
      {unmanaged ? (
        <>
          <button className="primary" onClick={() => setOpen(true)}>
            打开权限弹窗
          </button>
          {open && (
            <>
              <div className="p2-overlay" />
              <div
                className="p2-panel p2-unmanaged"
                role="dialog"
                aria-label="权限设置（未管理焦点）"
              >
                {form}
                <footer>
                  <button onClick={() => setOpen(false)}>取消</button>
                  <button
                    onClick={() => {
                      setResult("本地权限已保存");
                      setOpen(false);
                    }}
                  >
                    保存权限
                  </button>
                </footer>
                <p>反例只控制显示和隐藏；Esc、初始焦点与焦点归还都没有接入。</p>
              </div>
            </>
          )}
        </>
      ) : (
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>
            <button className="primary">打开权限弹窗</button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="p2-overlay" />
            <Dialog.Content
              className="p2-panel"
              onOpenAutoFocus={(e) => {
                e.preventDefault();
                initial.current?.focus();
              }}
            >
              <Dialog.Title>权限设置</Dialog.Title>
              <Dialog.Description>
                焦点先进入名称，关闭后返回入口。无抽屉手势逻辑。
              </Dialog.Description>
              {form}
              <footer>
                <Dialog.Close asChild>
                  <button>取消</button>
                </Dialog.Close>
                <Dialog.Close asChild>
                  <button
                    className="primary"
                    onClick={() => setResult("本地权限已保存")}
                  >
                    保存权限
                  </button>
                </Dialog.Close>
              </footer>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
      <button
        className="p2-background-action"
        onClick={() => setBackground((n) => n + 1)}
      >
        背景计数 {background}
      </button>
      <output className="p2-live">{result}</output>
    </section>
  );
}
