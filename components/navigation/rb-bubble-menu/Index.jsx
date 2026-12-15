import React from "react";
import BubbleMenu from "./BubbleMenu.jsx";

globalThis.React ??= React;

export default function Index() {
  return (
    <BubbleMenu
      logo={<strong>Atlas</strong>}
      items={["Index", "Journal", "About"].map((label) => ({
        label,
        href: "#",
      }))}
    />
  );
}
