import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [count, setCount] = useState(0);
  return (
    <>
      <button onClick={() => setCount(count + 1)}>切换月份</button>
      <div className="fn-row" key={count}>
        {["浏览", "收藏", "分享"].map((s, i) => (
          <div
            className="fn-paper"
            key={s}
            style={{
              animation: avoid ? "none" : `fn-enter 220ms ${i * 20}ms both`,
            }}
          >
            <b>{s}</b>
            {[12, 15, 19].map((v, j) => (
              <div
                key={j}
                style={{
                  animation: avoid
                    ? `fn-enter 390ms ${(i * 3 + j) * 130}ms both`
                    : "none",
                }}
              >
                {(i + 1) * v + count}
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
