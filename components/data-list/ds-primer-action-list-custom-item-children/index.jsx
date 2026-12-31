import { ActionList, Label } from "@primer/react";
import { ArrowRightIcon, ArrowLeftIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <ActionList>
    <ActionList.Item>
      <ActionList.LeadingVisual>
        <ArrowRightIcon />
      </ActionList.LeadingVisual>
      <Label>Choose this one</Label>
      <ActionList.TrailingVisual>
        <ArrowLeftIcon />
      </ActionList.TrailingVisual>
    </ActionList.Item>
  </ActionList>;
export default Example;
