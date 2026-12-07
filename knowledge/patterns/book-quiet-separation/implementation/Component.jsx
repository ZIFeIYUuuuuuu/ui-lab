import React from "react";
import { Accordion } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function BillSeparation({ avoid = false }) {
  const bills = [
    ["纸材", 120, 45],
    ["装订", 30, 14],
  ];
  return (
    <DemoTheme>
      <section className="fn-lab">
        <Accordion variant={avoid ? "separated" : "subtle"}>
          {bills.map(([s, a, b]) => (
            <Accordion.Item key={s} value={s}>
              <Accordion.Control>
                {s} · {a + b} 元
              </Accordion.Control>
              <Accordion.Panel>
                材料 {a} 元 · 加工 {b} 元
              </Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion>
      </section>
    </DemoTheme>
  );
}
