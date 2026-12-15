import React from "react";
import ModelViewer from "./ModelViewer.jsx";
import model from "./assets/Duck.glb?url";
export default function Index() {
  return (
    <ModelViewer
      url={model}
      environment="none"
      exposure={3.5}
      width="100%"
      height="100%"
    />
  );
}
