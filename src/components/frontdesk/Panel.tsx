import { cn } from "@/lib/utils";

export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "min-h-[calc(100dvh-64px)] w-full bg-white px-4 py-5 sm:min-h-0 sm:rounded-[33px] sm:px-8 sm:py-8 sm:shadow-[0_0_11px_0_rgb(151_23_23/0.06)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
