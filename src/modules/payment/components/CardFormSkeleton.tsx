const FIELD = "h-12 animate-pulse rounded-xl bg-white/70 motion-reduce:animate-none";

export function CardFormSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="text-[13.5px] text-console-label">Opening the card form…</span>
      <div className={FIELD} />
      <div className="grid grid-cols-2 gap-4">
        <div className={FIELD} />
        <div className={FIELD} />
      </div>
    </div>
  );
}
