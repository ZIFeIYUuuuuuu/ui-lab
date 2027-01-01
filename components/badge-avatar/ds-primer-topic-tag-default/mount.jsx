import React from "react";
import { createRoot } from "react-dom/client";
import Example from "./index.jsx";
import { BaseStyles } from "@primer/react";
import "@primer/primitives/dist/css/functional/themes/light.css";
import "@primer/primitives/dist/css/base/size/size.css";
import "@primer/primitives/dist/css/functional/size/size.css";
import "@primer/primitives/dist/css/functional/typography/typography.css";
document.documentElement.dataset.lightTheme="light";
document.documentElement.dataset.colorMode="light";

import "../../_shared/system-stage.js";

createRoot(document.getElementById("specimen")).render(<BaseStyles><Example /></BaseStyles>);
