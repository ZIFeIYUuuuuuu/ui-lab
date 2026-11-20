import type { ComponentProps } from "react";
import { cn } from "./utils";

export function Sidebar({ className, ...props }: ComponentProps<"aside">) {
  return <aside data-slot="sidebar" className={cn("border-border bg-sidebar", className)} {...props} />;
}
