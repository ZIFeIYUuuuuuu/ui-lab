"use client";

import { useRef } from "react";
import styles from "../frame.module.css";

export function DrawerExample() {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button className={styles.action} onClick={() => dialog.current?.showModal()}>打开抽屉</button>
    <dialog ref={dialog} className={styles.drawer} aria-labelledby="demo-drawer-title"
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <section>
        <h2 id="demo-drawer-title">显示选项</h2>
        <label><input type="checkbox" defaultChecked /> 显示预览提示</label>
        <button className={styles.action} onClick={() => dialog.current?.close()}>关闭抽屉</button>
      </section>
    </dialog>
  </>;
}
