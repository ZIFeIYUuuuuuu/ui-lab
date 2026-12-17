import React from "react";
import { Slot } from "@radix-ui/react-slot";
export function Button({ variant, size, asChild, className = "", ...props }) {
  const Tag = asChild ? Slot : "button";
  return (
    <Tag
      {...props}
      className={`rounded-xl px-3 py-2 text-sm disabled:opacity-40 ${variant === "outline" ? "border border-zinc-200 bg-white" : variant === "ghost" ? "" : "bg-zinc-900 text-white"} ${className}`}
    />
  );
}
export function Badge({ variant, className, ...props }) {
  return (
    <span
      className={
        "inline-block rounded-full border px-3 py-1 text-xs " + className
      }
      {...props}
    />
  );
}
import * as D from "@radix-ui/react-dialog";
import { Drawer as V } from "vaul";
export const Dialog = D.Root,
  DialogTitle = D.Title,
  DialogHeader = "header";
export const Drawer = V.Root,
  DrawerTitle = V.Title,
  DrawerHeader = "header";
export function DialogContent({ className, ...props }) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 bg-black/40" />
      <D.Content
        aria-describedby={undefined}
        className={
          "fixed left-1/2 top-1/2 w-[94vw] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white " +
          className
        }
        style={{ maxHeight: "94dvh", overflowY: "auto" }}
        {...props}
      />
    </D.Portal>
  );
}
export function DrawerContent({ className, ...props }) {
  return (
    <V.Portal>
      <V.Overlay className="fixed inset-0 bg-black/40" />
      <V.Content
        aria-describedby={undefined}
        className={
          "fixed inset-x-0 bottom-0 rounded-t-2xl bg-white p-3 " + className
        }
        {...props}
      />
    </V.Portal>
  );
}
export function Checkbox({ onCheckedChange, ...props }) {
  return (
    <input
      type="checkbox"
      onChange={(e) => onCheckedChange(e.target.checked)}
      {...props}
    />
  );
}
export function Progress({ value, className }) {
  return <progress max="100" value={value} className={"w-full " + className} />;
}
export function AspectRatio({ ratio, ...props }) {
  return (
    <div style={{ position: "relative", aspectRatio: ratio }} {...props} />
  );
}
