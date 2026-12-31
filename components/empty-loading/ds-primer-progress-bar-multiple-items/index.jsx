import { ProgressBar } from "@primer/react";
import React from "react";

const Example = () => <ProgressBar>
    <ProgressBar.Item progress={33} aria-label="Photo Usage" bg="accent.emphasis" />
    <ProgressBar.Item progress={23} aria-label="Application Usage" bg={"danger.emphasis"} />
    <ProgressBar.Item progress={14} aria-label="Music Usage" bg={"severe.emphasis"} />
  </ProgressBar>;
export default Example;
