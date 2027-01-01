import { useDetails, Details, Button } from "@primer/react";
import React from "react";

const Example = () => {
  const { getDetailsProps } = useDetails({ closeOnOutsideClick: true });
  return <Details {...getDetailsProps()}>
      <Details.Summary as={Button}>See Details</Details.Summary>
      This is some content
    </Details>;
};
export default Example;
