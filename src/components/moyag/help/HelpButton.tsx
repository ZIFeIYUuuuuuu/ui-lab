"use client";

/**
 * Fixed ❓ for pages that have no Dock. Pages with a Dock keep using the Dock's own ❓, so
 * only one entry shows per screen.
 */

import { useState } from "react";
import { createPortal } from "react-dom";
import { HelpCircle } from "@/components/moyag/icons";
import { useMoyag } from "@/store/moyag";
import { getManual } from "@/lib/help/manuals";
import { HelpModal } from "./HelpModal";

/**
 * Views whose own workspace already owns contextual help. The editing centre belongs here
 * because its global bottom-right button overlaps the automatic chat composer at ordinary
 * desktop widths and steals clicks from the send button. Automatic editing still exposes
 * help from its Dock; manual editing keeps its own workspace controls unobstructed.
 */
const DOCK_BEARING = new Set(["projects", "profile", "canvas", "video-studio"]);

export function HelpButton() {
  const view = useMoyag((s) => s.view);
  const [open, setOpen] = useState(false);
  const manual = getManual(view);
  if (!manual || DOCK_BEARING.has(view)) return null;

  return (
    <>
      <button
        type="button"
        data-help-button
        onClick={() => setOpen(true)}
        title="使用说明"
        aria-label="使用说明"
        className="fixed bottom-4 right-4 z-40 grid size-10 place-items-center rounded-full border border-border bg-card text-foreground shadow-lg transition-colors hover:bg-accent"
      >
        <HelpCircle className="size-5" />
      </button>
      {open &&
        typeof document !== "undefined" &&
        createPortal(<HelpModal manual={manual} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}
