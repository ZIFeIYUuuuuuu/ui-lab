import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./direction-aware-tabs.tsx";
window.React = React;
function Demo() {
  return (
    <div className="w-80">
      <C.DirectionAwareTabs
        tabs={["Day", "Week", "Month"].map((label, id) => ({
          label,
          id,
          content: (
            <div className="mt-3 rounded-2xl bg-white p-5 text-center shadow-sm">
              <p className="text-xs text-zinc-500">Walking distance</p>
              <strong className="text-3xl">{[4.8, 32.6, 126][id]} km</strong>
            </div>
          ),
        }))}
      />
    </div>
  );
}
mountReactDemo(Demo);
