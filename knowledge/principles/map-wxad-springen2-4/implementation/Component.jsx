import React from "react";
import * as Accordion from "@radix-ui/react-accordion";
import "./styles.css";

export default function PressSpecifications({ avoid = false }) {
  return (
    <Accordion.Root type="multiple" className="fn-lab">
      {[
        ["印刷参数", "铜版纸 · 四色胶印 · 150 g/m²"],
        ["交付记录", "检查装订方向，交工坊签收。"],
      ].map(([name, text]) => (
        <Accordion.Item value={name} key={name}>
          <Accordion.Header>
            <Accordion.Trigger>{name}</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content
            style={{
              border: avoid ? "0" : "2px solid #486b50",
              padding: avoid ? 0 : 14,
            }}
          >
            {text}
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
