// Upstream shadcn-ui/skeleton · f50887ae68d0fdcbfbe86b57be08af94a4c88a68 · MIT
// See the adjacent license notice for copyright.
import { cn } from "./classes"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("cn-skeleton animate-pulse", className)}
      {...props}
    />
  )
}

export { Skeleton }
