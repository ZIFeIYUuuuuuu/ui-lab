import React, { useState, useRef } from "react";
import {
  Form,
  TextField,
  Input,
  Label,
  Button,
  FieldError,
} from "react-aria-components";
import "./styles.css";

export default function GroupGapDiagnosis({ avoid = false }) {
  const form = useRef(null),
    [note, set] = useState("");
  function inspect() {
    const boxes = [...form.current.querySelectorAll("label,input")].map((n) =>
      n.getBoundingClientRect(),
    );
    set(
      "组内 " +
        Math.round(boxes[1].top - boxes[0].bottom) +
        "px · 组间 " +
        Math.round(boxes[2].top - boxes[1].bottom) +
        "px",
    );
  }
  return (
    <Form
      ref={form}
      validationBehavior="aria"
      onSubmit={(e) => {
        e.preventDefault();
        inspect();
      }}
      style={{ display: "grid", gap: avoid ? 2 : 18 }}
    >
      {["印件名称", "纸张规格"].map((s) => (
        <TextField
          key={s}
          isRequired
          style={{ display: "grid", gap: avoid ? 12 : 3 }}
        >
          <Label>{s}</Label>
          <Input />
          <FieldError>请填写{s}</FieldError>
        </TextField>
      ))}
      <Button type="submit">测量分组间距</Button>
      <output>{note}</output>
    </Form>
  );
}
