import React from "react";
import Component from "./focal-point-picker.tsx";
import "./demo.css";
import photo from "./assets/ridge.jpg";

export default function Demo() {
  return <Component src={photo} />;
}
