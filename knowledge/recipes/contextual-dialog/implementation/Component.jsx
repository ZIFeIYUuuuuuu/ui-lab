import React, { useState } from "react";
import * as Alert from "@radix-ui/react-alert-dialog";
import "./styles.css";

export default function ObjectArchiveConfirmation({ avoid = false }) {
  const [archived, setArchived] = useState([]);
  return (
    <section className="fn-lab">
      {["五月刊", "六月刊"].map((name) => (
        <div key={name}>
          {name}{" "}
          <Alert.Root>
            <Alert.Trigger asChild>
              <button disabled={archived.includes(name)}>
                {archived.includes(name) ? "已归档" : "归档" + name}
              </button>
            </Alert.Trigger>
            <Alert.Portal>
              <Alert.Overlay className="qe-drawer-shade" />
              <Alert.Content
                style={{
                  position: "fixed",
                  top: "28%",
                  left: "50%",
                  transform: "translateX(-50%)",
                  padding: 22,
                  background: "white",
                  zIndex: 200,
                }}
              >
                <Alert.Title>
                  {avoid ? "确认操作？" : "归档" + name + "？"}
                </Alert.Title>
                <Alert.Description>
                  归档后无法在待办中继续编辑。
                </Alert.Description>
                <Alert.Cancel>取消</Alert.Cancel>
                <Alert.Action
                  onClick={() =>
                    setArchived((a) => [...a, avoid ? "五月刊" : name])
                  }
                >
                  确认归档
                </Alert.Action>
              </Alert.Content>
            </Alert.Portal>
          </Alert.Root>
        </div>
      ))}
    </section>
  );
}
