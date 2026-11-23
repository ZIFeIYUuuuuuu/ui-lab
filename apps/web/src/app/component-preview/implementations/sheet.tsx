"use client";

import { useRef } from "react";
import styles from "./sheet.module.css";
import frame from "../frame.module.css";

export function RecreatedSheet() {
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  return <>
    <button ref={trigger} className={frame.action} onClick={() => {
      panel.current?.showModal();
      close.current?.focus();
    }}>打开发布面板</button>
    <dialog ref={panel} className={styles.sheet} aria-labelledby="sheet-title" aria-describedby="sheet-description"
      onClose={() => trigger.current?.focus()}
      onClick={(event) => { if (event.target === event.currentTarget) panel.current?.close(); }}>
      <section>
        <h2 id="sheet-title">发布检查</h2>
        <p id="sheet-description">检查当前版本的发布条件。</p>
        <ul><li>组件文档已更新</li><li>移动端预览已检查</li></ul>
        <button ref={close} className={frame.action} onClick={() => panel.current?.close()}>关闭发布面板</button>
      </section>
    </dialog>
  </>;
}
