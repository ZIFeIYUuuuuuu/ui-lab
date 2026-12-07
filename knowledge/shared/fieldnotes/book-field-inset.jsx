import React, { useState, useId } from "react";
export default function Specimen({ avoid = false }) {
  const [v, setV] = useState("100"),
    [dark, setDark] = useState(false),
    [locked, setLocked] = useState(false),
    uid = useId(),
    invalid = !/^[1-9]\d*$/.test(v);
  return (
    <>
      <div className="fn-controls">
        <label>
          <input
            type="checkbox"
            checked={dark}
            onChange={(e) => setDark(e.target.checked)}
          />
          暗色
        </label>
        <label>
          <input
            type="checkbox"
            checked={locked}
            onChange={(e) => setLocked(e.target.checked)}
          />
          锁定
        </label>
      </div>
      <div
        style={{
          background: dark ? "#22372c" : "#e7eee6",
          color: dark ? "white" : "#23372a",
          padding: 16,
        }}
      >
        <label>
          印量{" "}
          <input
            inputMode="numeric"
            disabled={locked}
            value={v}
            aria-invalid={invalid}
            aria-describedby={!avoid && invalid ? uid : undefined}
            onChange={(e) => setV(e.target.value)}
            style={{
              background: dark ? "#192c24" : "#fff",
              color: "inherit",
              boxShadow: avoid ? "none" : "inset 0 2px 3px #101d1655",
              borderColor: invalid && !avoid ? "#c34242" : "#899b8d",
            }}
          />
        </label>
        {invalid && !avoid && <small id={uid}>请输入正整数印量。</small>}
      </div>
    </>
  );
}
