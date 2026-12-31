import React from "react";
import { ActionList } from "@primer/react";

const Example = () => {
  const [isTrue, setIsTrue] = React.useState(false);
  return <ActionList>
      <ActionList.Item
    onSelect={() => {
      setIsTrue(!isTrue);
    }}
  >
        Activated? {isTrue ? "Yes" : "No"}
      </ActionList.Item>
    </ActionList>;
};
export default Example;
