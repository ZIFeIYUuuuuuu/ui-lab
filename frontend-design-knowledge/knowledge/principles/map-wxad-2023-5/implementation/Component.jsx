import React, { useState } from "react";
import "../../../shared/phase-two.css";
import "./styles.css";
export default function ReconstructPage({ fixedWidth = false }) {
  const [width, setWidth] = useState(680),
    [long, setLong] = useState(false),
    [saved, setSaved] = useState(false);
  return (
    <section className="p2-reconstruction">
      <details>
        <summary>静态参考稿（本项目自绘）</summary>
        <svg
          role="img"
          aria-label="760宽参考稿：左侧项目导航、右侧文档，主操作位于文档标题后"
          viewBox="0 0 760 240"
        >
          <rect
            x="1"
            y="1"
            width="758"
            height="238"
            rx="12"
            fill="#fff"
            stroke="#cbd9d0"
          />
          <rect x="18" y="18" width="150" height="204" rx="6" fill="#e5eee7" />
          <rect x="192" y="24" width="330" height="20" fill="#4f7560" />
          <rect x="632" y="18" width="100" height="36" rx="6" fill="#146451" />
          <rect x="192" y="80" width="540" height="134" fill="#f1f5f1" />
        </svg>
      </details>
      <div className="p2-controls">
        <label>
          模拟内容宽度 {width}px
          <input
            type="range"
            min="280"
            max="760"
            step="20"
            aria-label="模拟内容宽度"
            value={width}
            onChange={(e) => setWidth(+e.target.value)}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={long}
            onChange={(e) => setLong(e.target.checked)}
          />
          长内容
        </label>
      </div>
      <div
        className="p2-rebuild-viewport"
        style={{ width: `min(100%, ${width}px)` }}
      >
        <div
          className={
            "p2-rebuild-page " + (fixedWidth ? "p2-fixed-rebuild" : "")
          }
        >
          <nav aria-label="样例项目导航">
            <strong>项目工作区</strong>
            <button onClick={() => setSaved(false)}>设计文档</button>
            <button onClick={() => setSaved(false)}>项目成员</button>
          </nav>
          <main>
            <header>
              <h3>
                {long
                  ? "全球团队设计工程与知识实践迁移说明：非常长的中文标题及 long-unbroken-project-identifier-2026"
                  : "设计工程实践"}
              </h3>
              <button className="primary" onClick={() => setSaved(true)}>
                保存文档
              </button>
            </header>
            <label>
              项目名称
              <input defaultValue="设计知识系统" />
            </label>
            <div className="p2-rebuild-article">
              {Array.from({ length: long ? 10 : 3 }, (_, i) => (
                <p key={i}>
                  {long
                    ? "静态稿没有画出的情况，也必须有明确处理：长文案要换行，操作要保持可达，内容区可以滚动，窄窗口下导航应重新排列。"
                    : "固定同一份内容，检查不同宽度下的真实布局。"}
                </p>
              ))}
            </div>
            <output className="p2-live">
              {saved ? "文档已保存（本地）" : "等待编辑"}
            </output>
          </main>
        </div>
      </div>
    </section>
  );
}
