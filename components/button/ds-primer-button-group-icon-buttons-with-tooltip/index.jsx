import { ButtonGroup, IconButton } from "@primer/react";
import { PlusIcon, DashIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <ButtonGroup>
    <IconButton icon={PlusIcon} aria-label="Add" />
    <IconButton icon={DashIcon} aria-label="Subtract" />
  </ButtonGroup>;
export default Example;
