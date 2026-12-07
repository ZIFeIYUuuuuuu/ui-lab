import React from "react";
import { createRoot } from "react-dom/client";
import PortraitLightbox from "../../knowledge/principles/map-wxad-wxad-21/implementation/Component.jsx";
import appliedCSS from "../../knowledge/principles/map-wxad-wxad-21/implementation/workbench.css?inline";
import { connectProjectPage } from "../sdk/project-page.js";
import "./portrait.css";

createRoot(document.getElementById("portrait")).render(<PortraitLightbox />);
connectProjectPage({
  project: "portrait", readySelector: ".portrait-card", appliedCSS,
  doc: "/#/knowledge/principle/map-wxad-wxad-21",
}, { direct: true });
