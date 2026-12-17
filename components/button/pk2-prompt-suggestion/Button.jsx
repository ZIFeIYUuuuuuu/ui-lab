import React from "react"
import { cn } from "../../_shared/cn.js"

export function buttonVariants({ variant, size, className }) {
  return cn("inline-flex items-center justify-center rounded-lg bg-white hover:bg-zinc-100", variant !== "ghost" && "border border-zinc-200", size === "sm" ? "p-2" : "px-4 py-2", className)
}

export function Button({ variant, size, className, ...props }) {
  return <button className={buttonVariants({ variant, size, className })} {...props} />
}
