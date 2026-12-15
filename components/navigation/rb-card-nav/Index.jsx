import React from "react";
import CardNav from "./CardNav.jsx";

globalThis.React ??= React;

export default function Index() {
  return <CardNav logo={<strong>Atlas</strong>} cardHeight={144} />;
}
