import { ProgressBar } from "@primer/react";
import React from "react";

const Example = () => {
  return <>
      <ProgressBar progress={50} aria-label="Loading example" />
      <p style={{ color: "var(--fgColor-muted)", font: "var(--text-body-shorthand-medium)" }}>50% completed</p>
    </>;
};
export default Example;
