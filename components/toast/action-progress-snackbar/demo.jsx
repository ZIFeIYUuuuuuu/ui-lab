import React, { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { ProgressSnackbar } from "./index";
function Demo() {
  const [archived, setArchived] = useState(false),
    [visible, setVisible] = useState(false);
  const trigger = useRef();
  function restore() {
    setArchived(false);
    setVisible(false);
    trigger.current.focus();
  }
  return (
    <>
      <h2>项目手记</h2>
      <p>{archived ? "已归档" : "收件箱 · 1 篇笔记"}</p>
      <button
        ref={trigger}
        className="primary"
        onClick={() => {
          if (archived) restore();
          else {
            setArchived(true);
            setVisible(true);
          }
        }}
      >
        {archived ? "移回收件箱" : "归档笔记"}
      </button>
      {visible && (
        <ProgressSnackbar
          message="笔记已归档"
          onUndo={restore}
          onExpire={() => setVisible(false)}
        />
      )}
    </>
  );
}
createRoot(document.querySelector("main")).render(<Demo />);
