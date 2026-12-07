import React, { useEffect, useRef, useState } from "react";
import "./examples.css";

const modes = [
  ["recommendedExamples", "推荐"],
  ["avoidExamples", "反例"],
  ["comparisonExamples", "正反对照"],
];

function ExampleFrame({ path, title, drawerLayout }) {
  const ref = useRef(null);
  const [height, setHeight] = useState(190);
  useEffect(() => {
    const frame = ref.current;
    let observer;
    function observe() {
      observer?.disconnect();
      const root = frame.contentDocument?.getElementById("root");
      if (!root) return;
      function size() {
        const measured = Math.ceil(root.getBoundingClientRect().height);
        if (measured > 0) setHeight(measured);
      }
      observer = new ResizeObserver(size);
      observer.observe(root);
      size();
    }
    frame.addEventListener("load", observe);
    observe();
    return () => {
      frame.removeEventListener("load", observe);
      observer?.disconnect();
    };
  }, []);
  return (
    <iframe
      ref={ref}
      loading="lazy"
      src={"/" + path + "?preview=archive"}
      data-drawer-layout={drawerLayout}
      title={title}
      style={{ height }}
    />
  );
}

export default function ArticleExamples({ unit }) {
  const choices = modes.flatMap(([key, name]) =>
    (unit[key] || []).map((example, index) => ({
      example,
      label: index ? name + " " + (index + 1) : name,
    })),
  );
  const [id, setId] = useState(null);
  const choice = choices.find(({ example }) => example.id === id) || choices[0];
  if (!choice) return <p>此档案暂无可操作示例。</p>;
  // Both drawer examples run the same project form with a different layout.
  // Keep its instance so a reader can compare the same open, edited drawer.
  const isFloating = unit.id === "pattern/floating-drawer";
  let framePath = choice.example.path;
  let drawerLayout;
  if (isFloating && choice.example === unit.recommendedExamples[0])
    drawerLayout = "floating";
  if (isFloating && choice.example === unit.avoidExamples[0]) {
    drawerLayout = "flat";
    framePath = unit.recommendedExamples[0].path;
  }
  return (
    <div className="specimen" role="group" aria-label="交互示例">
      <div className="specimen-tools">
        <div className="variant-list" role="group" aria-label="选择示例版本">
          {choices.map(({ label, example }) => (
            <button
              type="button"
              key={example.id}
              aria-pressed={choice.example.id === example.id}
              onClick={() => setId(example.id)}
            >
              {label}
            </button>
          ))}
        </div>
        <a
          className="standalone-link"
          href={"/" + choice.example.path}
          target="_blank"
          rel="noreferrer"
        >
          独立打开 ↗
        </a>
      </div>
      <ExampleFrame
        key={framePath}
        path={framePath}
        drawerLayout={drawerLayout}
        title={unit.name + " · " + choice.label + "示例"}
      />
    </div>
  );
}
