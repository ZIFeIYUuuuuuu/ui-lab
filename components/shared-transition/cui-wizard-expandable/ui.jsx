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
