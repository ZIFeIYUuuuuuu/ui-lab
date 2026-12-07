import React, { useState } from "react";
import * as Collapsible from "@radix-ui/react-collapsible";
import "./styles.css";

export default function ExpandingMaterialCard({ avoid = false }) {
  const [open, set] = useState(false);
  return (
    <Collapsible.Root
      open={open}
      onOpenChange={set}
      className="fn-paper"
      style={{
        padding: avoid ? 6 : 18,
        boxShadow: open && !avoid ? "0 4px 12px #1e342533" : "none",
      }}
    >
      <h3>印版用料</h3>
      <p>两色专版，共三张。</p>
      <Collapsible.Trigger>
        {open ? "收起说明" : "查看说明"}
      </Collapsible.Trigger>
      <Collapsible.Content>
        抬起资料卡以核对接触阴影与承托层。
      </Collapsible.Content>
    </Collapsible.Root>
  );
}
