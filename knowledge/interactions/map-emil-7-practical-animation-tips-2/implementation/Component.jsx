import React, { useState, useRef } from "react";
import { FileButton, Button } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function ProofFileImport({ avoid = false }) {
  const [report, setReport] = useState("尚未导入");
  const version = useRef(0),
    reset = useRef(null);
  async function read(file) {
    if (!file) return;
    const request = ++version.current;
    try {
      const result = JSON.parse(await file.text());
      if (!Array.isArray(result)) throw Error();
      if (request === version.current)
        setReport("已导入 " + result.length + " 项");
    } catch {
      if (request === version.current) setReport("导入失败，需要 JSON 数组");
    } finally {
      reset.current?.();
    }
  }
  return (
    <DemoTheme>
      <section className="fn-lab">
        <FileButton
          resetRef={reset}
          onChange={read}
          accept="application/json,.json"
        >
          {(props) => (
            <Button
              {...props}
              onClick={(e) => {
                if (avoid) setReport("已导入");
                props.onClick(e);
              }}
            >
              导入校样 JSON
            </Button>
          )}
        </FileButton>
        <output>{report}</output>
      </section>
    </DemoTheme>
  );
}
