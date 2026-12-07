import React, { useState } from "react";
import { Modal, TextInput, Button } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function FirstProjectWizard({ avoid = false }) {
  const [open, set] = useState(false),
    [name, edit] = useState("");
  const storage = "ui-lab-project-" + (avoid ? "avoid" : "recommended");
  const [project, save] = useState(() => localStorage.getItem(storage) || "");
  return (
    <DemoTheme>
      <section className="fn-lab">
        <h3>{project || "项目库为空"}</h3>
        {project ? (
          <button
            onClick={() => {
              localStorage.removeItem(storage);
              save("");
            }}
          >
            清除本例项目
          </button>
        ) : (
          <Button onClick={() => set(true)}>
            {avoid ? "管理" : "新建第一个项目"}
          </Button>
        )}
        <Modal opened={open} onClose={() => set(false)} title="新建项目">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) {
                localStorage.setItem(storage, name.trim());
                save(name.trim());
                set(false);
              }
            }}
          >
            <TextInput
              required
              label="项目名"
              value={name}
              onChange={(e) => edit(e.currentTarget.value)}
            />
            <Button type="submit">创建</Button>
            <button type="button" onClick={() => set(false)}>
              取消
            </button>
          </form>
        </Modal>
      </section>
    </DemoTheme>
  );
}
