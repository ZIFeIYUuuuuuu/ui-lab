import React, { useState } from "react";
import { Menu, Button } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function SignatureMenu({ avoid = false }) {
  const [s, set] = useState("待签字");
  return (
    <DemoTheme>
      <section className="fn-lab">
        <h3>装帧评审</h3>
        <Button onClick={() => set("已签字")}>签字</Button>
        <Menu>
          <Menu.Target>
            <Button variant={avoid ? "filled" : "subtle"}>附属命令</Button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item onClick={() => set("已退回修改")}>退回修改</Menu.Item>
            <Menu.Item onClick={() => set("查看历史版本")}>
              查看历史版本
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
        <output>{s}</output>
      </section>
    </DemoTheme>
  );
}
