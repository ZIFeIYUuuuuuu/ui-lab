import React, { useState, useRef } from "react";
import "../../../shared/phase-two.css";
import "./styles.css";
export const semanticMotion = {
  disclosure: { duration: 180, easing: "cubic-bezier(.2,.8,.2,1)" },
  selection: { duration: 140, easing: "ease-out" },
  error: { duration: 180, easing: "ease-in-out" },
};
export default function SemanticMotion({ confused = false }) {
  const [open, setOpen] = useState([false, false]),
    [shown, setShown] = useState([false, false]),
    [selected, setSelected] = useState(0),
    [error, setError] = useState(false),
    [name, setName] = useState("");
  const panels = useRef([]),
    tabs = useRef(null),
    errorNode = useRef(null),
    generation = useRef([0, 0]);
  function animate(node, role, closing = false) {
    if (!node) return;
    node.getAnimations().forEach((a) => a.cancel());
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const token = semanticMotion[role];
    let frames =
      role === "error"
        ? [
            { transform: "translateX(0)" },
            { transform: "translateX(-5px)" },
            { transform: "translateX(5px)" },
            { transform: "translateX(0)" },
          ]
        : role === "selection"
          ? [{ opacity: 0.5 }, { opacity: 1 }]
          : [
              { opacity: 0.1, transform: "translateY(-6px)" },
              { opacity: 1, transform: "translateY(0)" },
            ];
    if (closing) frames = frames.reverse();
    if (confused)
      frames = [
        { transform: "scale(.4) rotate(-15deg)", opacity: 0.2 },
        { transform: "scale(1.15) rotate(10deg)", opacity: 1 },
        { transform: "scale(1) rotate(0)", opacity: 1 },
      ];
    return node.animate(frames, {
      duration: confused ? 1000 : token.duration,
      easing: confused ? "ease-in-out" : token.easing,
    });
  }
  function toggle(i) {
    const next = !open[i],
      token = ++generation.current[i];
    setOpen((v) => v.map((x, j) => (i === j ? next : x)));
    if (next) {
      setShown((v) => v.map((x, j) => (i === j ? true : x)));
      requestAnimationFrame(() => {
        if (generation.current[i] === token)
          animate(panels.current[i], "disclosure");
      });
    } else {
      const a = animate(panels.current[i], "disclosure", true);
      const hide = () => {
        if (generation.current[i] === token)
          setShown((v) => v.map((x, j) => (i === j ? false : x)));
      };
      a ? a.finished.then(hide).catch(() => {}) : hide();
    }
  }
  return (
    <section className="p2-semantic">
      <div className="p2-grid">
        {["联系设置", "关联设置"].map((text, i) => (
          <section key={text}>
            <button aria-expanded={open[i]} onClick={() => toggle(i)}>
              {text}
            </button>
            <div
              ref={(n) => (panels.current[i] = n)}
              className="p2-semantic-disclosure"
              hidden={!shown[i]}
            >
              <strong>{text}</strong>
              <p>同样的开合角色，共用 disclosure 参数。</p>
              <button onClick={() => toggle(i)}>收起设置</button>
            </div>
          </section>
        ))}
      </div>
      <div className="p2-semantic-tabs" role="tablist" aria-label="示例标签">
        {["概览", "成员", "记录"].map((t, i) => (
          <button
            key={t}
            role="tab"
            aria-selected={selected === i}
            onClick={() => {
              setSelected(i);
              animate(tabs.current, "selection");
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div ref={tabs} role="tabpanel">
        当前内容：{["概览", "成员", "记录"][selected]}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setError(!name);
          if (!name)
            requestAnimationFrame(() => animate(errorNode.current, "error"));
        }}
      >
        <label>
          项目标题
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={error}
          />
        </label>
        <button type="submit">检查标题</button>
        <p
          ref={errorNode}
          role="status"
          className={error ? "p2-semantic-error" : ""}
        >
          {error ? "! 请填写项目标题" : name ? "标题可用" : "等待检查"}
        </p>
      </form>
      <p className="p2-note">
        {confused
          ? "反例把普通切换、开合和错误都套用 1000ms 旋转弹跳。"
          : "开合 180ms、选中 140ms、错误 180ms；一致的是语义角色，不是所有数值。"}
      </p>
    </section>
  );
}
