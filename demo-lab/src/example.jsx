import React, { useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { loadManifest } from "./registry";
import ExampleStage from "./ExampleStage";
import "./styles.css";
import "./article-embed.css";

const { unit: id, variant, example: exampleId } = document.body.dataset;
const root = createRoot(document.getElementById("root"));
const query = new URLSearchParams(location.search);
const inTerms = query.get("preview") === "terms";
const inArticle = query.get("preview") === "archive";
if (inArticle) document.documentElement.classList.add("article-sample");
else if (inTerms) document.documentElement.classList.add("terms-sample");
else if (query.has("preview")) document.body.classList.add("preview");

function watchDrawerLayout(notify) {
  const observer = new MutationObserver(notify);
  observer.observe(window.frameElement, {
    attributes: true,
    attributeFilter: ["data-drawer-layout"],
  });
  return () => observer.disconnect();
}

function DrawerInArticle({ unit }) {
  const flat = useSyncExternalStore(
    watchDrawerLayout,
    () => window.frameElement?.dataset.drawerLayout === "flat",
  );
  return <ExampleStage unit={unit} inArticle demoProps={{ flat }} />;
}
root.render(
  <main className="standalone">
    <p role="status">正在加载案例…</p>
  </main>,
);
loadManifest(id)
  .then((unit) => {
    if (!unit) throw new Error("Missing manifest");
    root.render(
      <main className="standalone">
        {!inArticle && !inTerms && (
          <header>
            <a href={"/#/knowledge/" + unit.id}>Fieldnotes / 返回知识文章</a>
            <h1>{unit.name}</h1>
            <p>
              {unit.id} · 原始审核 {unit.reviewStatus}
            </p>
          </header>
        )}
        {inArticle &&
        id === "pattern/floating-drawer" &&
        variant === "recommended" &&
        window.frameElement ? (
          <DrawerInArticle unit={unit} />
        ) : (
          <ExampleStage
            unit={unit}
            variant={variant}
            exampleId={exampleId}
            inArticle={inArticle || inTerms}
          />
        )}
      </main>,
    );
  })
  .catch(() =>
    root.render(
      <main className="standalone">
        <p role="alert">
          案例暂时无法加载。<a href="/#/">返回知识目录</a>
        </p>
      </main>,
    ),
  );
