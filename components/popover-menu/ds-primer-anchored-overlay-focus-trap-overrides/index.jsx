import React, { useRef, useState } from "react";
import { AnchoredOverlay, Button } from "@primer/react";
import classes from "./AnchoredOverlay.features.stories.module.css";

const Example = () => {
  const initialFocusRef = useRef(null);
  const [open, setOpen] = useState(false);
  return <AnchoredOverlay
    open={open}
    onOpen={() => setOpen(true)}
    onClose={() => setOpen(false)}
    renderAnchor={(props) => <Button {...props}>Button</Button>}
    focusTrapSettings={{ initialFocusRef }}
    overlayProps={{
      role: "dialog",
      "aria-modal": true,
      "aria-label": "Focus Trap Demo Overlay",
      className: classes.Overlay
    }}
    focusZoneSettings={{ disabled: true }}
    preventOverflow={false}
  >
      {
    /* Safari needs an explicit role when list markers are hidden. */
  }
      {
    /* eslint-disable-next-line jsx-a11y/no-redundant-roles */
  }
      <ul role="list" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        <li>
          <Button>First button</Button>
        </li>
        <li>
          <Button ref={initialFocusRef}>Initial focus</Button>
        </li>
      </ul>
    </AnchoredOverlay>;
};
export default Example;
