import { cn } from "@/lib/utils";

const FIELD =
  "flex h-12 items-center rounded-xl border border-dashed border-console-label/40 px-3.5 text-[14px] text-console-label";

export function CardFieldsPreview() {
  return (
    <div aria-hidden className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-4">
      <span className={cn(FIELD, "col-span-2")}>Name on card</span>
      <span className={cn(FIELD, "col-span-2")}>Card number</span>
      <span className={FIELD}>MM / YY</span>
      <span className={FIELD}>CVV</span>
    </div>
  );
}
