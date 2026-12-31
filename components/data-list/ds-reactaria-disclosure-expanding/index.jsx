import React from "react";
"use client";
import { Disclosure, DisclosureHeader, DisclosurePanel } from "../../_shared/react-aria-starter/Disclosure.jsx";
import { useState } from "react";
function Example() {
  let [isExpanded, setIsExpanded] = useState(true);
  return <Disclosure
    isExpanded={isExpanded}
    onExpandedChange={setIsExpanded}
  >

      <DisclosureHeader>Download, Install, and Set Up</DisclosureHeader>
      <DisclosurePanel>Instructions on how to download, install, and set up</DisclosurePanel>
    </Disclosure>;
}

export default Example;
