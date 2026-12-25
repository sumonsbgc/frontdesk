import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Wordmark({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("inline-flex shrink-0 rounded-md", className)} aria-label="Metro Front Desk home">
      <Image src="/brand/frontdesk-logo.svg" alt="Metro Front Desk" width={150} height={40} priority className="h-8 w-auto sm:h-10" />
    </Link>
  );
}

export function HospitalityMark({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/hospitality-logo.svg"
      alt="Metro Hospitality"
      width={158}
      height={40}
      className={cn("h-8 w-auto sm:h-10", className)}
    />
  );
}
