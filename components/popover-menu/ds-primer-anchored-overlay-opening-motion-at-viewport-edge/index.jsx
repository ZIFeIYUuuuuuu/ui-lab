import React, { useState } from "react";
import { FeatureFlags } from "@primer/react/experimental";
import { AnchoredOverlay, Button } from "@primer/react";
import classes from "./AnchoredOverlay.features.stories.module.css";

const Example = () => {
    const [open, setOpen] = useState(false);
    return <FeatureFlags flags={{ primer_react_css_anchor_positioning: true }}>
        <p>Open the overlay near the bottom edge. It should slide down into its flipped position above the anchor.</p>
        <AnchoredOverlay
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      side="outside-bottom"
      width="small"
      height="xsmall"
      renderAnchor={(props) => <Button {...props} className={classes.OpeningMotionTrigger}>
              Open overlay
            </Button>}
      overlayProps={{ role: "dialog", "aria-label": "Opening motion" }}
    >
          <div className={classes.PlaygroundCell}>
            The browser flips this overlay above its anchor.
            <Button onClick={() => setOpen(false)}>Close overlay</Button>
          </div>
        </AnchoredOverlay>
      </FeatureFlags>;
  };
export default Example;
