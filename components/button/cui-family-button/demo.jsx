import React, { useState } from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./family-button.tsx";
window.React = React;
function Demo() {
  const [note, setNote] = useState("");
  return (
    <C.FamilyButton>
      <div className="grid gap-2 text-sm text-white">
        {["New note", "New folder", "New list"].map((label) => (
          <button
            className="rounded-xl bg-white/10 px-6 py-2"
            key={label}
            onClick={() => setNote(label)}
          >
            {" "}
            {note === label ? "✓ " : ""}
            {label}
          </button>
        ))}
      </div>
    </C.FamilyButton>
  );
}
mountReactDemo(Demo);
