import React from "react";
"use client";
import { useRef } from "react";
import { DialogTrigger } from "react-aria-components/Popover";
import { Popover } from "../../_shared/react-aria-starter/Popover.jsx";
import { TextField } from "../../_shared/react-aria-starter/TextField.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Switch } from "../../_shared/react-aria-starter/Switch.jsx";
function Example() {
  let inputRef = useRef(null);
  return <div style={{ display: "flex", gap: 8, alignItems: "end" }}>
      <TextField label="Search" placeholder="Search products" inputRef={inputRef} />
      <DialogTrigger>
        <Button>Filters</Button>

        <Popover restoreFocus={inputRef} style={{ padding: 16 }}>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Switch defaultSelected>In stock</Switch>
            <Switch>On sale</Switch>
          </div>
        </Popover>
      </DialogTrigger>
    </div>;
}

export default Example;
