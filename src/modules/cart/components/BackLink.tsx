import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="mb-4 inline-flex w-fit items-center gap-1 rounded-full key-surface py-1.5 pr-4 pl-2 text-[13px] font-semibold text-ink-soft shadow-key-sm transition-[box-shadow,color] hover:text-brand active:shadow-well"
    >
      <ChevronLeft className="size-4" aria-hidden />
      {label}
    </Link>
  );
}
