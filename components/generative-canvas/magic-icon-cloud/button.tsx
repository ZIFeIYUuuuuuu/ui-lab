import React from "react"

export function Button({ variant, size, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant: "outline"; size: "icon" }) {
  return <button data-variant={variant} data-size={size} className={`${className} grid size-9 cursor-pointer place-items-center rounded-lg border bg-white`} {...props} />
}
