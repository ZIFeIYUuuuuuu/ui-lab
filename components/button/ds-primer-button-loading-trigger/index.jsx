import React, { useState } from "react";
import { Button } from "@primer/react";
import { DownloadIcon } from "@primer/octicons-react";

const Example = () => {
  const [isLoading, setIsLoading] = useState(false);
  const handleClick = () => {
    setIsLoading(true);
  };
  return <Button loading={isLoading} onClick={handleClick} leadingVisual={DownloadIcon}>
      Export
    </Button>;
};
export default Example;
