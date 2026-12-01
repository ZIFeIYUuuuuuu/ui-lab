import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [desc, setDesc] = useState(false),
    rows = [
      ["封面", 80],
      ["插页", 9.5],
      ["内文", 1200.25],
    ];
  return (
    <>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th scope="col" style={{ textAlign: "left" }}>
              印件
            </th>
            <th scope="col" aria-sort={desc ? "descending" : "ascending"}>
              <button onClick={() => setDesc(!desc)}>
                印量 {desc ? "↓" : "↑"}
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {[...rows]
            .sort((a, b) => (a[1] - b[1]) * (desc ? -1 : 1))
            .map(([name, v]) => (
              <tr key={name}>
                <th scope="row" style={{ textAlign: "left", fontWeight: 500 }}>
                  {name}
                </th>
                <td
                  style={{
                    textAlign: avoid ? "left" : "right",
                    fontVariantNumeric: avoid ? "normal" : "tabular-nums",
                  }}
                >
                  {avoid ? String(v) : v.toFixed(2)}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </>
  );
}
