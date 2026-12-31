import "@patternfly/patternfly/patternfly-base.css";
import React from "react";
import { createRoot } from "react-dom/client";
import Example from "./index.jsx";
import "../../_shared/system-stage.js";

createRoot(document.getElementById("specimen")).render(<Example />);
