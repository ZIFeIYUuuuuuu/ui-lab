import React, { useState } from "react";
import { PasswordInput } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function InsetPassword({ avoid = false }) {
  const [value, set] = useState("");
  return (
    <DemoTheme>
      <section className="fn-lab">
        <PasswordInput
          label="交付口令"
          value={value}
          onChange={(e) => set(e.currentTarget.value)}
          error={value && value.length < 6 ? "至少输入六个字符" : null}
          styles={{
            input: { boxShadow: avoid ? "none" : "inset 0 2px 3px #16332333" },
          }}
        />
        <output>{value.length} 个字符</output>
      </section>
    </DemoTheme>
  );
}
