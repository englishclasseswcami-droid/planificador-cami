import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-base font-bold transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop",
  {
    variants: {
      variant: {
        default: "bg-ink text-white hover:bg-[#2c2c2c]",
        secondary: "bg-white text-ink ring-1 ring-border hover:bg-muted",
        lime: "bg-pop text-ink hover:bg-[#c6ef2e]",
        ghost: "hover:bg-muted",
        destructive: "bg-destructive text-white hover:bg-[#9d2e2a]",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-10 px-3 text-sm",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
