import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import Widget from "./index.jsx";
const params = new URLSearchParams(location.search),
  card = params.get("preview") === "card";
document.documentElement.toggleAttribute(
  "data-compact",
  card || params.get("embed") === "1",
);
document.querySelector("#theme").onclick = (e) => {
  const dark = document.documentElement.dataset.uiTheme !== "dark";
  document.documentElement.dataset.uiTheme = dark ? "dark" : "light";
  e.target.textContent = dark ? "浅色模式" : "深色模式";
};
function Demo() {
  const [name, setName] = useState("沿岸观察");
  return (
    <div className="cover">
      <small>FIELD NOTES / VOL. 01</small>
      <h2>{name || "作品目录"}</h2>
      <Widget defaultOpen={card}>
        <article>01　潮汐与地形</article>
        <article>02　沿岸建筑</article>
      </Widget>
    </div>
  );
}
createRoot(document.querySelector("#root")).render(<Demo />);
