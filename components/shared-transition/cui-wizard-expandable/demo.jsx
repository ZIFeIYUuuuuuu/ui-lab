import React, { useState } from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./wizard-expandable.tsx";
window.React = React;
function Demo() {
  const [note, setNote] = useState("");
  const [team, setTeam] = useState("");
  return (
    <C.default
      badgeText="Workspace setup"
      steps={["Profile", "Team", "Review"].map((title, i) => ({
        title,
        id: String(i),
        description: [
          "Choose a display name.",
          "Name your workspace.",
          "Check your details.",
        ][i],
        content:
          i === 2 ? (
            <p>
              {note} · {team}
            </p>
          ) : (
            <input
              className="w-full rounded-lg border p-2"
              aria-label={title}
              value={i ? team : note}
              onChange={(e) => (i ? setTeam : setNote)(e.target.value)}
            />
          ),
      }))}
    />
  );
}
mountReactDemo(Demo);
