import React from "react";
import { createRoot } from "react-dom/client";
import Example from "./index.jsx";
// Keep original href values for React identity, including links rendered in portals.
document.addEventListener("click",event=>{ if(event.target.closest("a[href]"))event.preventDefault(); }, true);
import "../../_shared/system-stage.js";

createRoot(document.getElementById("specimen")).render(<Example />);
