import React from "react";
import Stepper, { Step } from "./Stepper.jsx";
export default function Index() {
  return (
    <div style={{ zoom: Math.min(0.92, window.innerHeight / 320) }}>
      <Stepper
        width="min(90vw,440px)"
        completedContent={<p>Album published.</p>}
      >
        <Step>Choose your photos</Step>
        <Step>Arrange the album</Step>
        <Step>Ready to publish?</Step>
      </Stepper>
    </div>
  );
}
