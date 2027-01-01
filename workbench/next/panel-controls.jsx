import React from "react";
export const number = (v) =>
  v?.id === "original"
    ? "原版"
    : (v?.legacy ? "旧 " : "V") + String(v?.number ?? "–").padStart(2, "0");
export const origins = {
  local: "本地组合",
  codex: "Codex 创作",
  manual: "手调",
  mix: "组合",
  look: "复用外观",
  legacy: "旧动效",
  original: "原版",
};
export const code = (i) => "ABCDEFGH"[i];
export function Icon({ icon: Icon, label, className = "", ...rest }) {
  return (
    <button
      className={"nl-icon " + className}
      aria-label={label}
      title={label}
      {...rest}
    >
      <Icon size={16} strokeWidth={1.75} />
    </button>
  );
}
export function Scope({ s }) {
  return (
    <select
      aria-label="作用范围"
      className="nl-scope"
      value={s.target?.selector || ""}
      onChange={(e) =>
        s.selectTarget(
          s.items.find((t) => t.selector === e.target.value),
          s.panel === "notes",
        )
      }
    >
      <option value="" disabled>
        选一个部件
      </option>
      {s.items.map((t) => (
        <option key={t.selector} value={t.selector}>
          {t.label}
        </option>
      ))}
    </select>
  );
}
