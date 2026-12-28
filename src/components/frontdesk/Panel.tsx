import { cn } from "@/lib/utils";

export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "min-h-[calc(100dvh-64px)] w-full px-4 pt-6 pb-14 sm:min-h-0 sm:px-2 sm:pt-4",
        className,
      )}
    >
      {children}
    </div>
  );
}
