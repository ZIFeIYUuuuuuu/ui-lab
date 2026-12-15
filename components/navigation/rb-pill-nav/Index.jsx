import React from "react";

import PillNav from "./PillNav.jsx";

export default function Index() {
  return (
    <PillNav
      collapse="never"
      size="sm"
      items={[
        { label: "Home" },
        { label: "Work" },
        { label: "Studio" },
        { label: "Contact" },
      ]}
    />
  );
}
