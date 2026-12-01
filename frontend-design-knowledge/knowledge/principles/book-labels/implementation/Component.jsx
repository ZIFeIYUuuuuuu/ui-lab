import React, { useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const [multi, setMulti] = useState(false);
  return (
    <section className="fn-lab" aria-label="切换单份详情与多份比较">
      <button onClick={() => setMulti(!multi)}>
        {multi ? "查看单份" : "比较两份"}
      </button>
      {multi ? (
        <table>
          <thead>
            <tr>
              <th>印件</th>
              <th>印量</th>
            </tr>
          </thead>
          <tbody>
            {["封面", "内页"].map((s, i) => (
              <tr key={s}>
                <td>
                  {avoid ? "印件：" : ""}
                  {s}
                </td>
                <td>
                  {avoid ? "印量：" : ""}
                  {(i + 1) * 500}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>
          {avoid
            ? "名称：封面　交付日期：周五　数量：500"
            : "封面于周五交付，共 500 份。"}
        </p>
      )}
    </section>
  );
}
