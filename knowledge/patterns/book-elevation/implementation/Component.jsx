import React from "react";
import { PopoverProvider, PopoverDisclosure, Popover } from "@ariakit/react";
import "./styles.css";

export default function SurfaceCommands({ avoid = false }) {
  return (
    <section className="fn-paper">
      <h3>出版工作台</h3>
      <PopoverProvider placement="bottom-start">
        <PopoverDisclosure>查看导出信息</PopoverDisclosure>
        <Popover
          style={{
            background: "#f6f8f1",
            padding: 14,
            zIndex: 210,
            boxShadow: avoid ? "none" : "0 5px 16px #1a302854",
          }}
        >
          <strong>导出设置</strong>
          <PopoverProvider placement="right-start">
            <PopoverDisclosure>更多格式</PopoverDisclosure>
            <Popover
              style={{
                background: "white",
                padding: 14,
                zIndex: 211,
                boxShadow: avoid ? "none" : "0 10px 26px #12251f66",
              }}
            >
              PDF · SVG · PNG
            </Popover>
          </PopoverProvider>
        </Popover>
      </PopoverProvider>
    </section>
  );
}
