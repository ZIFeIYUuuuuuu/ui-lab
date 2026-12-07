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
      <Widget
        defaultOpen={card}
        onAction={(v) =>
          setName(v === "复制作品" ? name + " 副本" : v + " · 沿岸观察")
        }
      >
        <h2>{name}</h2>
      </Widget>
    </div>
  );
}
createRoot(document.querySelector("#root")).render(<Demo />);
