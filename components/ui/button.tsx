import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Shadcn-style Button tuned for the wedding invitation design.
 *
 * Base layer provides: accessibility (focus ring), transitions, disabled state.
 * Visual layers (colours, padding, radius) come from the caller via variant or
 * className — keeping the existing CSS design intact.
 */
const buttonVariants = cva(
  // Base: accessibility, pointer, transitions — no visual opinions
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap",
    "transition-colors",
    "focus-visible:outline-none",
    "focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg1)]",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        /** Warm-gold filled — primary CTA */
        default:
          "bg-[var(--accent)] text-[var(--bg1)] font-medium hover:bg-[var(--accent)]/90",
        /** Transparent — relies on the .btn CSS class for full styling */
        ghost: "hover:bg-white/5",
        /** Outlined with accent colour, circular — relies on .mute CSS class */
        icon: "rounded-full border border-[var(--accent)] bg-[rgba(24,27,28,0.85)] text-[var(--accent)] backdrop-blur-sm",
      },
      size: {
        default: "h-10 rounded-md px-4 py-2 text-sm font-medium",
        sm: "h-9 rounded-md px-3 text-sm",
        lg: "h-11 rounded-md px-8 text-base",
        icon: "h-10 w-10",
        /** No sizing utilities — the CSS class owns size */
        none: "",
      },
    },
    defaultVariants: {
      variant: "ghost",
      size: "none",
    },
  },
);

export type ButtonVariant = NonNullable<
  VariantProps<typeof buttonVariants>["variant"]
>;
export type ButtonSize = NonNullable<
  VariantProps<typeof buttonVariants>["size"]
>;

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /**
   * When true the Button renders its child as the root element (Radix Slot).
   * Use for anchor buttons: `<Button asChild><a href="…">label</a></Button>`
   */
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
