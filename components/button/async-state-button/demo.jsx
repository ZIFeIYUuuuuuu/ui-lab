import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { AsyncButton } from "./index";
function Demo() {
  const [fail, setFail] = useState(false);
  async function save() {
    await new Promise((resolve) => setTimeout(resolve, 850));
    if (fail) throw Error("模拟失败");
  }
  return (
    <>
      <div className="modes">
        {["模拟成功", "模拟失败"].map((label, i) => (
          <button
            key={label}
            aria-pressed={fail === Boolean(i)}
            onClick={() => setFail(Boolean(i))}
          >
            {label}
          </button>
        ))}
      </div>
      <h2>文稿修改</h2>
      <AsyncButton save={save} />
    </>
  );
}
createRoot(document.querySelector("main")).render(<Demo />);
