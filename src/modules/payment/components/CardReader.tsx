import { cn } from "@/lib/utils";

export function CardReader({ isPaused = false }: { isPaused?: boolean }) {
  return (
    <div aria-hidden className="relative h-[250px] w-[270px] sm:h-[300px] sm:w-[330px]">
      <div className="absolute inset-x-0 bottom-0 h-[52%] rounded-[32px] neu-card">
        <span className="absolute inset-x-[9%] top-4 h-2.5 rounded-full bg-ink/85" />
        <span className="absolute inset-x-[9%] top-12 bottom-5 flex items-center justify-between rounded-[20px] neu-well px-6">
          <span className="flex gap-2">
            <span className="h-2 w-10 rounded-full bg-mist/50" />
            <span className="h-2 w-5 rounded-full bg-mist/50" />
          </span>
          <span className="size-3.5 rounded-full bg-review shadow-pilot-amber motion-safe:animate-pilot" />
        </span>
      </div>
      <div className="absolute inset-x-0 top-0 h-[calc(48%+21px)] overflow-hidden">
        <div
          className={cn(
            "absolute inset-x-[13%] top-3 aspect-[1/1.15] rounded-[20px] bg-brand shadow-capsule",
            isPaused ? "translate-y-[18%]" : "motion-safe:animate-card-dip",
          )}
        >
          <span className="absolute inset-0 rounded-[20px] bg-[radial-gradient(120%_90%_at_100%_0%,rgb(255_255_255/0.28),transparent_55%)]" />
          <span className="absolute top-5 left-5 h-7 w-9 rounded-md bg-white/85" />
          <span className="absolute top-7 right-5 h-1.5 w-14 rounded-full bg-white/45" />
          <span className="absolute top-11 right-5 h-1.5 w-9 rounded-full bg-white/30" />
        </div>
      </div>
    </div>
  );
}
