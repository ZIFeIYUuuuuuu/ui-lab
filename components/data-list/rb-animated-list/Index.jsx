import React from "react";
import AnimatedList from "./AnimatedList.jsx";

const small = window.innerWidth < 600;

globalThis.React ??= React;

export default function Index() {
  return <AnimatedList maxHeight={small ? 242 : 400} />;
}
