import React, { useId } from "react";
import { Tooltip } from "react-tooltip";
import "./styles.css";

export default function SharedToolbarTip({ avoid = false }) {
  const uid = "tools" + useId().replace(/[^a-z0-9]/gi, "");
  const names = ["原寸", "放大", "适配"];
  return (
    <section className="fn-lab">
      <div className="fn-row" role="toolbar" aria-label="图像校样工具">
        {names.map((name, i) => (
          <button
            key={name}
            type="button"
            data-tooltip-id={avoid ? uid + i : uid}
            data-tooltip-content={name + " · 图像工具"}
          >
            {name}
          </button>
        ))}
      </div>
      {(avoid ? names.map((_, i) => uid + i) : [uid]).map((id) => (
        <Tooltip
          key={id}
          id={id}
          role="tooltip"
          place="top"
          delayHide={avoid ? 0 : 160}
          clickable={false}
          closeEvents={{ mouseleave: true, blur: true }}
          globalCloseEvents={{ escape: true }}
        />
      ))}
    </section>
  );
}
