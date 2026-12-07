import React, { useState } from "react";
import { Drawer, TextInput, Button } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function ProjectSidePage({ flat = false }) {
  const [open, set] = useState(false),
    [name, edit] = useState("设计系统"),
    [draft, write] = useState(name);
  return (
    <DemoTheme>
      <section className="drawer-context">
        <h3>项目 / {name}</h3>
        <Button
          onClick={() => {
            write(name);
            set(true);
          }}
        >
          打开项目设置
        </Button>
        <Drawer
          opened={open}
          onClose={() => set(false)}
          title="项目设置"
          position="right"
          offset={flat ? 0 : 14}
          radius={flat ? 0 : 16}
          overlayProps={{ backgroundOpacity: flat ? 0 : 0.32 }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              edit(draft.trim());
              set(false);
            }}
          >
            <TextInput
              label="项目名称"
              value={draft}
              required
              onChange={(e) => write(e.currentTarget.value)}
            />
            <Button type="submit">保存项目</Button>
          </form>
        </Drawer>
      </section>
    </DemoTheme>
  );
}
