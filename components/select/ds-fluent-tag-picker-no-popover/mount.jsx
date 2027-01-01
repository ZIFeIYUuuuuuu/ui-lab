import React from "react";
import { createRoot } from "react-dom/client";
import Example from "./index.jsx";
import { FluentProvider } from "@fluentui/react-provider";
import { webLightTheme } from "@fluentui/react-theme";
import "../../_shared/system-stage.js";

createRoot(document.getElementById("specimen")).render(<FluentProvider theme={webLightTheme}><Example /></FluentProvider>);
