import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import * as C from "./sortable-list";
import "./demo.css";

function Demo() {
  const [v, set] = useState(
    ["Review the brief", "Choose a location", "Pack the camera"].map(
      (text, id) => ({ text, id, checked: false, description: "" }),
    ),
  );
  const [, setDrag] = useState(null);
  return (
    <div className="grid place-items-center [&>*]:max-w-full">
      <C.SortableList
        items={v}
        setItems={set}
        onCompleteItem={(id) =>
          set(v.map((x) => (x.id === id ? { ...x, checked: !x.checked } : x)))
        }
        renderItem={(item, order, onCompleteItem, onRemoveItem) => (
          <C.SortableListItem
            key={item.id}
            {...{ item, order, onCompleteItem, onRemoveItem }}
            handleDrag={() => setDrag(item.id)}
          />
        )}
      />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
