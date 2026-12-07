import React, { Suspense, useState } from "react";
import { demos } from "./demo-registry";

const variants = {
  recommended: ["recommendedExamples", "推荐实现"],
  avoid: ["avoidExamples", "反面实现"],
  comparison: ["comparisonExamples", "并排对照"],
};

class DemoBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p role="alert">
        案例加载失败。刷新页面后可重新加载。{" "}
        <a href={this.props.href}>打开独立页面</a>
      </p>
    ) : (
      this.props.children
    );
  }
}

export default function ExampleStage({
  unit,
  variant = "recommended",
  exampleId,
  inArticle = false,
  demoProps,
}) {
  const [replay, setReplay] = useState(0);
  const toast = unit.id.includes("toast");
  const [duration, setDuration] = useState(
    toast ? 5000 : unit.id.includes("css-hover") ? 300 : 220,
  );
  const [field, label] = variants[variant] || variants.recommended;
  const options = unit[field];
  const example = options.find((item) => item.id === exampleId) || options[0];
  const Demo = example && demos["/" + example.sourcePath];
  if (!Demo) return <p role="alert">找不到这条规则的案例入口。</p>;
  return (
    <div className={"example-stage " + variant}>
      {!inArticle && (
        <div className="stage-top">
          <span className="stage-label">{label}</span>
          <div className="stage-tools">
            <button onClick={() => setReplay((value) => value + 1)}>
              重放
            </button>
            <a href={"/" + example.path} target="_blank" rel="noreferrer">
              独立页面
            </a>
          </div>
        </div>
      )}
      {unit.parameters?.duration && (
        <label className="duration-label">
          {toast ? "自动关闭" : "过渡时间"} {duration}ms
          <input
            aria-label="演示时间"
            type="range"
            min={toast ? 1000 : 100}
            max={toast ? 10000 : 600}
            step={toast ? 1000 : 20}
            value={duration}
            onChange={(event) => setDuration(Number(event.target.value))}
          />
        </label>
      )}
      {!inArticle && unit.coreComponent && (
        <div className="stage-guide">
          <strong>{unit.coreComponent.name}</strong>
          <p>
            {variant === "avoid"
              ? unit.coreComponent.avoid
              : unit.coreComponent.operation}
          </p>
        </div>
      )}
      <div className="stage-content">
        <DemoBoundary href={"/" + example.path} key={example.id + replay}>
          <Suspense
            fallback={
              <p role="status" className="stage-loading">
                正在加载案例…
              </p>
            }
          >
            <div data-demo-ready="">
              <Demo duration={duration} {...demoProps} />
            </div>
          </Suspense>
        </DemoBoundary>
      </div>
    </div>
  );
}
