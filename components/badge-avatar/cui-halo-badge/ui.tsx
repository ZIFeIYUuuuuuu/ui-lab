import { cva } from "class-variance-authority"
export const badgeVariants = cva("inline-flex items-center rounded-full px-3 py-1 text-xs font-medium", {variants:{variant:{default:"bg-zinc-900 text-white",secondary:"bg-zinc-100",destructive:"bg-red-600 text-white",outline:"border"}}})
