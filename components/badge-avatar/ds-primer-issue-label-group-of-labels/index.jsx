import { Stack } from "@primer/react";
import { IssueLabel } from "@primer/react/experimental";
import React from "react";

const Example = () => <Stack direction="horizontal" gap="condensed" wrap="wrap">
    <IssueLabel variant="blue">Issue label</IssueLabel>
    <IssueLabel variant="purple">Another label</IssueLabel>
    <IssueLabel variant="green">A third label</IssueLabel>
    <IssueLabel variant="orange">Issue label</IssueLabel>
    <IssueLabel variant="yellow">Another label</IssueLabel>
    <IssueLabel variant="brown">A third label</IssueLabel>
  </Stack>;
export default Example;
