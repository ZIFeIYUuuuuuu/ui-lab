import React from "react";
import LineSidebar from "./LineSidebar.jsx";
export default function Index() {
  return (
    <LineSidebar
      items={["Overview", "Gallery", "Journal", "Studio", "Contact"]}
      defaultActive={0}
    />
  );
}
