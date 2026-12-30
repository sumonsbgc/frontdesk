import Image from "next/image";
import Link from "next/link";
import { publicConfig } from "@/lib/config/publicConfig";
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
    <a
      href={publicConfig("METRO_HOSPITALITY_URL")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Metro Hospitality, opens in a new tab"
      className={cn("inline-flex shrink-0 rounded-md", className)}
    >
      <Image src="/brand/hospitality-logo.svg" alt="Metro Hospitality" width={158} height={40} className="h-8 w-auto sm:h-10" />
    </a>
  );
}
