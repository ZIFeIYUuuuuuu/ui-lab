import React from "react";
import { createRoot } from "react-dom/client";
import "./demo.css";

import Toolbar from "./toolbar-expandable";
import { Camera, Sliders, Send } from "lucide-react";
function Demo() {
  return (
    <div className="grid place-items-center [&>*]:max-w-full">
      <Toolbar
        badgeText="Workflow"
        steps={["Capture", "Edit", "Publish"].map((title, i) => ({
          title,
          id: title,
          icon: [Camera, Sliders, Send][i],
          description: [
            "Import original photographs",
            "Fine-tune exposure and color",
            "Export the final collection",
          ][i],
          content: (
            <div className="p-4">
              {
                [
                  "Select a collection to begin.",
                  "Adjust shadows before highlights.",
                  "Choose a cover for your gallery.",
                ][i]
              }
            </div>
          ),
        }))}
      />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
