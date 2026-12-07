import { connectProjectPage } from "../workbench/sdk/project-page.js";
import appliedCSS from "./workbench.css?inline";
connectProjectPage({
  project: "signal",
  appliedCSS,
  doc: new URL("./README.txt", import.meta.url).pathname,
});
