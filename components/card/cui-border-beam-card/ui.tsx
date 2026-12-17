import React from "react"
import { cn } from "../../_shared/cn.js"
function element(Tag, styles) {
  return React.forwardRef(function Surface({ className, variant, size, align, ...props }, ref) {
    return <Tag {...props} ref={ref} className={cn(styles, className)} />
  })
}
export const Card = element("div", "rounded-xl bg-white border")
export const CardHeader = element("div", "p-6")
export const CardTitle = element("h3", "font-semibold")
export const CardDescription = element("p", "mt-2 text-sm text-zinc-500")
export const CardAction = element("div", "")
export const CardContent = element("div", "px-6")
export const CardFooter = element("footer", "p-6")
