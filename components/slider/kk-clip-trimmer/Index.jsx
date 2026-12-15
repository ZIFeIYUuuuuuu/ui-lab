import React from "react";
import Component from "./clip-trimmer.tsx";
import "./demo.css";
import photo from "./assets/valley.jpg";

export default function Demo() {
  return <Component src={photo} />;
}
