import React from "react";
import { createRoot } from "react-dom/client";
import * as C from "./feature-voting";
import "./demo.css";
import { ChevronUp } from "lucide-react";
const V = C.FeatureVoting;
function Demo() {
  return (
    <div className="grid grid-cols-1 [&>*]:w-full">
      <V.Root
        className="divide-y rounded-2xl border bg-white px-4 shadow-sm"
        defaultValue={{ a: 48, b: 31, c: 17 }}
      >
        {["a", "b", "c"].slice(0, 3).map((x, j) => (
          <V.Item
            value={x}
            key={x}
            className="flex items-center justify-between gap-4 py-3"
          >
            <V.Title className="text-sm font-medium">
              {["Offline editing", "Shared albums", "Smart tags"][j]}
            </V.Title>
            <V.Trigger className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm aria-pressed:bg-blue-100">
              <ChevronUp size={16} />
              <V.Count />
            </V.Trigger>
          </V.Item>
        ))}
      </V.Root>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
