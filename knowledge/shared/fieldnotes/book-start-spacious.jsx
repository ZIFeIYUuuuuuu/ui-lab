import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [dense, setDense] = useState(false),
    [values, setValues] = useState(["", ""]),
    [check, setCheck] = useState(false);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={dense}
          onChange={(e) => setDense(e.target.checked)}
        />
        紧凑排列
      </label>
      <form
        className="fn-paper"
        style={{ display: "grid", gap: avoid ? 7 : dense ? 12 : 22 }}
        onSubmit={(e) => {
          e.preventDefault();
          setCheck(true);
        }}
      >
        {["印件名称", "纸张规格"].map((s, i) => (
          <label
            key={s}
            style={{ display: "grid", gap: avoid ? 7 : dense ? 2 : 4 }}
          >
            {s}
            <input
              value={values[i]}
              onChange={(e) =>
                setValues(values.map((v, j) => (j === i ? e.target.value : v)))
              }
            />
            {check && !values[i].trim() && <small>请填写{s}</small>}
          </label>
        ))}
        <button>检查字段</button>
      </form>
    </>
  );
}
