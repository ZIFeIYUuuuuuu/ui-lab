import React from "react";

import Folder from "./Folder.jsx";

export default function Index() {
  return (
    <div style={{ zoom: "clamp(0.5, 0.002 * 100vh / 1px, 1)" }}>
      <Folder label="Studio notes" />
    </div>
  );
}
