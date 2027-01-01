import React from "react";
"use client";
import { ProgressList, ProgressListItem } from "../../_shared/react-aria-starter/ProgressList.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { useState } from "react";
let steps = [
  { id: "cart", label: "Cart" },
  { id: "shipping", label: "Shipping" },
  { id: "payment", label: "Payment" },
  { id: "review", label: "Review" }
];
function Example() {
  let [index, setIndex] = useState(1);
  return <div style={{ display: "flex", flexDirection: "column", alignItems: "start", gap: 16, maxWidth: "100%" }}>
      <ProgressList
    aria-label="Checkout"
    items={steps}
    selectedKey={steps[index].id}
  >

        {(step) => <ProgressListItem>{step.label}</ProgressListItem>}
      </ProgressList>
      <div style={{ display: "flex", gap: 8 }}>
        <Button onPress={() => setIndex(Math.max(0, index - 1))}>Back</Button>
        <Button onPress={() => setIndex(Math.min(steps.length - 1, index + 1))}>Next</Button>
      </div>
    </div>;
}

export default Example;
