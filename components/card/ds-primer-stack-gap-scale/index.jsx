import { Stack } from "@primer/react";
import React from "react";

const Placeholder = ({ label }) => <div
  style={{
    padding: "var(--base-size-8) var(--base-size-16)",
    backgroundColor: "var(--bgColor-accent-muted)",
    border: "1px solid var(--borderColor-accent-muted)",
    borderRadius: "var(--borderRadius-medium)",
    fontSize: "var(--text-body-size-small)"
  }}
>
    {label}
  </div>;

const Example = () => <Stack gap="spacious">
    {["none", "tight", "condensed", "cozy", "normal", "spacious"].map((gap) => <Stack key={gap}>
        <span style={{ fontSize: "var(--text-body-size-small)", color: "var(--fgColor-muted)" }}>
          gap=&quot;{gap}&quot;
        </span>
        <Stack direction="horizontal" gap={gap}>
          <Placeholder label="A" />
          <Placeholder label="B" />
          <Placeholder label="C" />
        </Stack>
      </Stack>)}
  </Stack>;
export default Example;
