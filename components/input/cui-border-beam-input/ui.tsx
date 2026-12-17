import React from "react"
import { cn } from "../../_shared/cn.js"
function element(Tag, styles) {
  return React.forwardRef(function Surface({ className, variant, size, align, ...props }, ref) {
    return <Tag {...props} ref={ref} className={cn(styles, className)} />
  })
}
export const InputGroup = element("div", "flex items-center rounded-lg border")
export const InputGroupAddon = element("div", "px-2")
export const InputGroupButton = element("button", "px-2")
export const InputGroupInput = element("input", "flex-1 p-2")
export const InputGroupText = element("span", "text-sm")
export const InputGroupTextarea = element("textarea", "flex-1")
