"use client";

import { useState } from "react";
import styles from "../frame.module.css";

export function RecreatedCheckbox() {
  const [checked, setChecked] = useState(false);
  return <section className={styles.demoPanel} aria-label="收件偏好">
    <header className={styles.demoHeader}><h2>收件偏好</h2><output className={styles.inlineStatus}>{checked ? "接收摘要" : "已暂停"}</output></header>
    <label className={styles.optionRow}><input type="checkbox" className={styles.nativeCheck} checked={checked}
      onChange={(event) => setChecked(event.target.checked)} />接收每周摘要</label>
    <label className={styles.optionRow}><input type="checkbox" className={styles.nativeCheck}
      aria-describedby="required-delivery" disabled defaultChecked />必要服务通知</label>
    <small id="required-delivery">由管理员统一开启。</small>
  </section>;
}

export function RecreatedBreadcrumb() {
  const [location, setLocation] = useState("按钮");
  return <section className={styles.demoPanel}>
    <header className={styles.demoHeader}><h2>组件文档</h2></header>
    <nav aria-label="当前位置" className={styles.breadcrumbTrail}>
      <ol><li><a href="#trail-current" onClick={() => setLocation("工作区")}>工作区</a></li>
        <li><details onKeyDown={(event) => {
          if (event.key === "Escape" && event.currentTarget.open) {
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }
        }}><summary aria-label="展开更多路径">…</summary>
          <ul>{["文档索引", "设计指南"].map((name) => <li key={name}><a href="#trail-current" onClick={(event) => {
            setLocation(name);
            const details = event.currentTarget.closest("details");
            if (details) { details.open = false; details.querySelector("summary")?.focus(); }
          }}>{name}</a></li>)}</ul>
        </details></li>
        <li><a href="#trail-current" onClick={() => setLocation("组件库")}>组件库</a></li>
        <li aria-current="page" id="trail-current">{location}</li>
      </ol>
    </nav>
    <p className={styles.demoBodyText}>展开中间层级可在文档与设计指南之间切换。</p>
  </section>;
}
