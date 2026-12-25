import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  [
    "relative isolate inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full font-bold tracking-[-0.005em] select-none",
    "transition-[transform,box-shadow,background-color,color] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
    "hover:-translate-y-px active:translate-y-0 active:scale-[0.98]",
    "outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
    "disabled:pointer-events-none disabled:opacity-60 aria-disabled:opacity-60",
    "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
    "before:pointer-events-none before:absolute before:inset-x-[10%] before:top-px before:-z-10 before:h-[52%] before:rounded-[50%_50%_60%_60%/90%_90%_40%_40%] before:bg-linear-to-b before:from-white/25 before:to-white/0 before:content-['']",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: "bg-brand text-white shadow-capsule hover:bg-brand-deep hover:shadow-capsule-hover",
        secondary:
          "bg-white text-ink shadow-capsule-line before:hidden hover:bg-blush hover:text-brand hover:shadow-capsule-line-hover",
        ghost: "bg-transparent text-brand before:hidden hover:bg-blush",
      },
      size: {
        sm: "h-9 px-4 text-[13.5px] [&_svg]:size-4",
        md: "h-11 px-6 text-sm [&_svg]:size-4",
        lg: "h-12 px-7 text-[15px] [&_svg]:size-[18px]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

export function Button({ className, variant, size, asChild = false, type, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      type={asChild ? undefined : (type ?? "button")}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
