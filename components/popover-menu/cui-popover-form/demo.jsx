import React, { useState } from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./popover-form.tsx";
window.React = React;
function Demo() {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  return (
    <C.PopoverForm
      title="Quick note"
      open={open}
      setOpen={setOpen}
      showSuccess={false}
      showCloseButton
      openChild={
        <form
          className="grid h-full gap-2 p-4 pt-11"
          onSubmit={(e) => {
            e.preventDefault();
            localStorage.setItem("cult-note", note);
            setOpen(false);
          }}
        >
          <textarea
            aria-label="Note"
            className="resize-none"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button className="pill justify-self-end">Save</button>
        </form>
      }
    />
  );
}
mountReactDemo(Demo);
