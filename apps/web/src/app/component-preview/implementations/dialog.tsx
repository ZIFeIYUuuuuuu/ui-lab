"use client";

import { useRef, useState, type FormEvent } from "react";
import styles from "./dialog.module.css";

export function RecreatedDialog() {
  const panel = useRef<HTMLDialogElement>(null);
  const firstField = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [name, setName] = useState("林安");
  const [handle, setHandle] = useState("linan");
  const [notice, setNotice] = useState("");

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setName(String(values.get("name")));
    setHandle(String(values.get("handle")));
    setNotice("预览资料已更新");
    panel.current?.close();
  }

  return (
    <div className={styles.example}>
      <button ref={trigger} className={styles.button} onClick={() => { setNotice(""); panel.current?.showModal(); firstField.current?.focus(); }}>打开资料对话框</button>
      <p role="status" className={styles.status}>{notice}</p>
      <dialog ref={panel} className={styles.dialog} aria-labelledby="preview-dialog-title" aria-describedby="preview-dialog-description"
        onClose={(event) => { event.currentTarget.querySelector("form")?.reset(); trigger.current?.focus(); }}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const items = [...event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled)")];
          const first = items.at(0);
          const last = items.at(-1);
          if (event.shiftKey ? event.target === first : event.target === last) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) panel.current?.close();
        }}
      >
        <form className={styles.form} onSubmit={save}>
          <header className={styles.header}>
            <h1 id="preview-dialog-title">编辑资料</h1>
            <p id="preview-dialog-description">修改这个示例里的显示名称和标识。</p>
            <button type="button" className={styles.close} aria-label="关闭资料对话框" onClick={() => panel.current?.close()}>×</button>
          </header>
          <div className={styles.fields}>
            <label>显示名称<input name="name" key={name} defaultValue={name} ref={firstField} required maxLength={32} /></label>
            <label>标识<input name="handle" key={handle} defaultValue={handle} required maxLength={32} /></label>
          </div>
          <footer className={styles.footer}>
            <button type="button" className={styles.button} onClick={() => panel.current?.close()}>取消</button>
            <button className={`${styles.button} ${styles.primary}`} type="submit">保存</button>
          </footer>
        </form>
      </dialog>
    </div>
  );
}
