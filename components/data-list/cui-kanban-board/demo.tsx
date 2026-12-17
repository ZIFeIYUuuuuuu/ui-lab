import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import * as C from "./kanban-board";
import "./demo.css";

function Demo() {
  const [v, set] = useState(
    ["Scout locations", "Edit selects", "Publish gallery"].map((title, i) => ({
      title,
      id: String(i),
      status: i === 2 ? "done" : "todo",
      assignee: { name: title, avatar: "./assets/" + (i + 1) + ".jpg" },
    })),
  );
  const [drag, setDrag] = useState(null);
  return (
    <div className="grid grid-cols-1 [&>*]:w-full">
      <div className="grid h-64 grid-cols-2 gap-5">
        {["todo", "done"].map((id, k) => (
          <C.Column
            key={id}
            column={{
              id,
              status: id,
              title: k ? "Done" : "To do",
              cards: v.filter((x) => x.status === id),
            }}
            dragState={drag}
            setDragState={setDrag}
            onDrop={(card, from, to) =>
              set(v.map((x) => (x.id === card ? { ...x, status: to } : x)))
            }
          />
        ))}
      </div>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
