import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const KEY_BASE =
  "group relative flex h-full w-full flex-col items-center justify-start rounded-[28px] px-3 pt-7 pb-6 text-center sm:px-4 sm:pt-9 sm:pb-8";

const KEY_MOTION = "transition-[box-shadow,transform] duration-200 ease-out active:scale-[0.985] active:shadow-key-pressed";

export const KEY_RAISED = cn(KEY_MOTION, "key-surface shadow-key hover:shadow-key-lift");

export const KEY_PRESSED = cn(KEY_MOTION, "bg-console shadow-key-pressed");

export type Status = { text: string; tone: "price" | "label" };

type TileFaceProps = { image: string | null; name: string; status: Status; corner?: ReactNode };

export function TileFace({ image, name, status, corner }: TileFaceProps) {
  return (
    <>
      {corner}
      <span className="mb-4 flex size-[72px] shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_32%_26%,#ffffff_0%,var(--color-console)_68%)] shadow-well sm:mb-5 sm:size-[88px] lg:size-[100px]">
        <span className="relative block size-10 transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-[1.06] group-focus-visible:-translate-y-1 sm:size-12 lg:size-14">
          {image ? <Image src={image} alt="" fill sizes="(min-width: 1024px) 56px, 48px" className="object-contain" /> : null}
        </span>
      </span>
      <span className="font-display text-[13.5px] leading-tight font-bold tracking-[-0.01em] text-balance text-ink sm:text-[15.5px]">{name}</span>
      {status.text ? (
        <span
          className={cn(
            "mt-1.5 text-[13px] leading-snug text-balance sm:text-[14px]",
            status.tone === "price" && "font-semibold text-ink tabular-nums",
            status.tone === "label" && "text-console-label",
          )}
        >
          {status.text}
        </span>
      ) : null}
    </>
  );
}
