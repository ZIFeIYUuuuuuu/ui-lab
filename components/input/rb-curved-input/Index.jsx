import React from "react";
import CurvedInput from "./CurvedInput.jsx";

const small = window.innerWidth < 600;

globalThis.React ??= React;

export default function Index() {
  return <CurvedInput width={small ? 365 : 450} />;
}
