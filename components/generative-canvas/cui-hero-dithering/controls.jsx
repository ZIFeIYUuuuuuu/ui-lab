import { Slot } from "@radix-ui/react-slot"
export function Button({asChild,size,className, ...props}) {
  const Element = asChild ? Slot : "button"
  return <Element className={"rounded-full bg-primary px-5 py-3 text-sm text-white "+className} {...props}/>
}
export function Badge({variant,...props}) {return <span {...props}/>}
