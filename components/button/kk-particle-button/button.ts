import { cva } from "class-variance-authority";

export const buttonVariants = cva("inline-flex items-center justify-center rounded-md text-sm font-medium disabled:pointer-events-none disabled:opacity-50", {
  variants: {
    variant: { default: "bg-zinc-900 text-white hover:bg-zinc-800", outline: "border bg-white", secondary: "bg-zinc-100", destructive: "bg-red-600 text-white", ghost: "hover:bg-zinc-100", link: "underline" },
    size: { default: "h-9 px-4 py-2", sm: "h-8 px-3", lg: "h-10 px-6", icon: "size-9" },
  },
  defaultVariants: { variant: "default", size: "default" },
});
