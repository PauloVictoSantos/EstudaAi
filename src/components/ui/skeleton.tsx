import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("sk-pulso tw:rounded-md tw:bg-[var(--sk-cor)]", className)}
      {...props}
    />
  )
}

export { Skeleton }
