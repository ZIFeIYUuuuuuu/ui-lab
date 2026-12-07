import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { HoldButton } from "./index";
function Demo() {
  const [done, setDone] = useState(false);
  return (
    <>
      <h2>重置工作区</h2>
      <p role="status">
        {done
          ? "工作区已恢复默认设置。"
          : "按住鼠标或空格键 1.1 秒，松开即可取消。"}
      </p>
      <HoldButton confirmed={done} onConfirm={() => setDone(true)} />{" "}
      {done && <button onClick={() => setDone(false)}>重新演示</button>}
    </>
  );
}
createRoot(document.querySelector("main")).render(<Demo />);
