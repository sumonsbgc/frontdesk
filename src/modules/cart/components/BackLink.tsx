import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="mb-1 inline-flex items-center gap-1 text-[13px] font-semibold text-stone hover:text-brand"
    >
      <ChevronLeft className="size-4" aria-hidden />
      {label}
    </Link>
  );
}
