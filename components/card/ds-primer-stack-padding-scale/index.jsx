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
    {["none", "tight", "condensed", "cozy", "normal", "spacious"].map((padding) => <Stack key={padding}>
        <span style={{ fontSize: "var(--text-body-size-small)", color: "var(--fgColor-muted)" }}>
          padding=&quot;{padding}&quot;
        </span>
        <Stack padding={padding} style={{ backgroundColor: "var(--bgColor-muted)" }}>
          <Placeholder label="Content" />
        </Stack>
      </Stack>)}
  </Stack>;
export default Example;
