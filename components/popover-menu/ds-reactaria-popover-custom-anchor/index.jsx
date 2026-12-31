import React from "react";
"use client";
import { useState, useRef } from "react";
import { Popover } from "../../_shared/react-aria-starter/Popover.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
function Example() {
  let [isOpen, setOpen] = useState(false);
  let triggerRef = useRef(null);
  return <div>
      <Button onPress={() => setOpen(true)}>Trigger</Button>
      <span ref={triggerRef} style={{ paddingLeft: 12 }}>Popover will be positioned relative to me</span>
      <Popover
    style={{ padding: 16 }}
    triggerRef={triggerRef}
    isOpen={isOpen}
    onOpenChange={setOpen}
  >

        I'm over here!
      </Popover>
    </div>;
}

export default Example;
