import React from "react";
"use client";
import { SheetTrigger } from "react-aria-components/Sheet";
import { Sheet, Heading } from "../../_shared/react-aria-starter/Sheet.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
function Example() {
  return <SheetTrigger>
      <Button>Settings</Button>
      {
    /* By default, Sheet.tsx applies a fade transition to the backdrop.
       This example adds a custom transform animation to the sheet. */
  }
      <style>{`
      @keyframes sheet-transform {
        from {
          transform-origin: top right;
          transform: skew(10deg) scale(0.8);
        }

        to {
          transform: skew(0deg) scale(1);
        }
      }`}</style>

      <Sheet swipeAnimation="sheet-transform">

        <Heading slot="title">Sheet</Heading>
        <p style={{ marginTop: 0 }}>This sheet has a custom swipe animation.</p>
        <div style={{ height: 300, width: "100%", background: "var(--gray-200)", borderRadius: 16, marginBottom: 16 }} />
        <Button slot="close">Close</Button>
      </Sheet>
    </SheetTrigger>;
}

export default Example;
