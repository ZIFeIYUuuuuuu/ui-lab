import {Tooltip as Primitive} from "radix-ui"
import {cn} from "../../_shared/cn.js"

function element(Tag, base) {
  return function Control({className, variant, size, orientation, ...props}) {
    return <Tag className={cn(base, variant === "default" && "bg-black text-white", variant === "secondary" && "bg-neutral-100", size === "icon" && "size-8", orientation === "vertical" && "h-full w-px", className)} {...props} />
  }
}
export const Button = element("button", "inline-flex cursor-pointer items-center justify-center gap-1 rounded-md px-2 py-1 text-sm hover:bg-neutral-200 disabled:opacity-40")
export const Input = element("input", "w-full rounded-md border px-3 py-1 text-sm")
export const Textarea = element("textarea", "w-full rounded-md border p-2 text-sm")
export const Card = element("div", "rounded-lg border bg-white")
export const Badge = element("span", "rounded-full border px-2 text-xs")
export const Avatar = element("span", "inline-flex items-center justify-center overflow-hidden rounded-full bg-neutral-100")
export const AvatarFallback = element("span", "text-xs")
export const Separator = element("div", "h-px w-full bg-neutral-200")
export const Tooltip = Primitive.Root
export const TooltipProvider = Primitive.Provider
export const TooltipTrigger = Primitive.Trigger
export const TooltipContent = element(Primitive.Content, "rounded bg-black px-2 py-1 text-xs text-white")
