import React from "react";
import { createRoot } from "react-dom/client";
import * as C from "./choice-poll";
import "./demo.css";

const P = C.ChoicePoll;
function Demo() {
  return (
    <div className="grid grid-cols-1 [&>*]:w-full">
      <P.Root className="rounded-2xl border bg-white p-5 shadow-sm">
        <P.Title>Where should we shoot next?</P.Title>
        <P.Options>
          {["Alpine lakes", "Coastal cliffs", "Desert dunes"].map((x) => (
            <P.Option key={x} value={x}>
              <P.Indicator />
              <P.Label>{x}</P.Label>
            </P.Option>
          ))}
        </P.Options>
      </P.Root>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
