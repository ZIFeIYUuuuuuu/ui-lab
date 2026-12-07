import { connectStudio } from "../../../../workbench/sdk/index.js";
import appliedCSS from "./workbench.css?inline";
connectStudio({
  project: "portrait",
  readySelector: ".portrait-card",
  appliedCSS,
  doc: "/#/knowledge/principle/map-wxad-wxad-21",
});
