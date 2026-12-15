import React from "react";
import { MorphingPopover, MorphingPopoverTrigger, MorphingPopoverContent } from "./morphing-popover.tsx";

export default function Index() {
  return (
    <MorphingPopover>
      <MorphingPopoverTrigger className="rounded-full bg-zinc-900 px-5 py-3 text-white">＋ Add note</MorphingPopoverTrigger>
      <MorphingPopoverContent className="w-72 rounded-2xl p-4">
        <label>Field notes<textarea autoFocus placeholder="What did you notice?" className="mt-3 block h-24 w-full resize-none outline-none" /></label>
      </MorphingPopoverContent>
    </MorphingPopover>
  );
}
