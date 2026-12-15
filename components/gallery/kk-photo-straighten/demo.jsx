import React from "react";
import { createRoot } from "react-dom/client";
import Component from "./photo-straighten.tsx";
import photo from "./assets/1501785888041-af3ef285b470.jpg";

createRoot(document.getElementById("root")).render(<Component src={photo} />);
