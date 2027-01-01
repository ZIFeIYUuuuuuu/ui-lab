import { useDetails, Details } from "@primer/react";
import React from "react";

const Example = () => {
  const { getDetailsProps } = useDetails({ closeOnOutsideClick: true });
  return <Details {...getDetailsProps()}>
      <summary>Custom see Details</summary>
      This is some content
    </Details>;
};
export default Example;
