import React from "react";
import { createMotionComponent } from "@fluentui/react-motion";
import { Field } from "@fluentui/react-field";
import { ProgressBar } from "@fluentui/react-progress";
const SwingMotion = createMotionComponent({
  // translate percentages are relative to the element's own width, not the container's.
  // The indeterminate bar is ~33% the width of its container, so:
  //   translate: '-100%' === left: '-33%' (one bar-width off-screen to the left)
  //   translate: '300%'  === left: '100%' (3 × bar-width ≈ full container width, off-screen to the right)
  keyframes: [{ translate: "-100%" }, { translate: "300%" }],
  duration: 2e3,
  easing: "ease-in-out",
  direction: "alternate",
  // loop by reversing direction
  iterations: Infinity,
  reducedMotion: {
    // The gradient bar is 100% of the container for reduced motion, which is 3x wider
    keyframes: [{ translate: "-100%" }, { translate: "100%" }],
    duration: 6e3,
    // slower speed
    easing: "linear"
    // no acceleration
  }
});
export const MotionCustom = () => <Field validationMessage="Custom indeterminate animation" validationState="none">
    <ProgressBar
  indeterminateMotion={{
    children: (_, motionProps) => <SwingMotion {...motionProps} />
  }}
/>
  </Field>;

export default MotionCustom;
