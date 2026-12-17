import React from "react"
import { cn } from "../../_shared/cn.js"
function element(Tag, styles) {
  return React.forwardRef(function Surface({ className, variant, size, align, ...props }, ref) {
    return <Tag {...props} ref={ref} className={cn(styles, className)} />
  })
}
export const Button = element("button", "rounded-lg bg-zinc-900 text-white px-4 py-2 text-sm")
