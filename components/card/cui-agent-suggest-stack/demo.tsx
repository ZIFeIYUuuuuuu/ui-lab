import React from "react";
import { createRoot } from "react-dom/client";
import * as C from "./agent-suggest-card-stack";
import "./demo.css";

function Demo() {
  return (
    <div className="grid place-items-center [&>*]:max-w-full">
      <C.AgentSuggestCardStack
        logoIcon={
          <image
            href="./assets/1.jpg"
            width="16"
            height="16"
            preserveAspectRatio="xMidYMid slice"
          />
        }
      />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
