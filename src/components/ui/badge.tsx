import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-white/50 text-text backdrop-blur-sm",
        primary:
          "border-transparent bg-pink-light text-priority-high",
        secondary:
          "border-transparent bg-blue-light text-blue",
        success:
          "border-transparent bg-green-light text-priority-low",
        warning:
          "border-transparent bg-yellow-light text-amber-600",
        outline: "text-text border-white/50 bg-white/30 backdrop-blur-sm",
        glass:
          "border-white/40 bg-white/20 text-text backdrop-blur-md shadow-sm",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
