import React from "react";
import { createRoot } from "react-dom/client";
import * as C from "./collab-toolbar";
import "./demo.css";

function Demo() {
  return (
    <div className="grid place-items-center [&>*]:max-w-full">
      <C.CollabToolbar
        groups={[
          ["phone", "desktop", "compass"],
          "avatars",
          ["chat", "upload"],
        ]}
        avatars={["Alex", "Lily", "Rae"].map((name, i) => ({
          name,
          imageUrl: "./assets/" + (i + 1) + ".jpg",
        }))}
      />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
