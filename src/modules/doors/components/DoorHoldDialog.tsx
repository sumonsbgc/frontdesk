"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Dialog } from "radix-ui";
import { LockKeyhole, X } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import type { DoorHold } from "../holds";

type DoorHoldDialogProps = {
  hold: DoorHold;
  className: string;
  children: ReactNode;
};

export function DoorHoldDialog({ hold, className, children }: DoorHoldDialogProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className={className}>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[rgb(15_15_25/0.45)]" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-[420px] -translate-x-1/2 -translate-y-1/2 animate-rise rounded-[28px] key-surface p-6 text-center shadow-2xl focus-visible:outline-none sm:p-8">
          <Dialog.Close
            aria-label="Close"
            className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full text-console-label transition-colors hover:bg-white/60 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
          >
            <X className="size-[18px]" aria-hidden />
          </Dialog.Close>
          <span className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full neu-well text-brand">
            <LockKeyhole className="size-7" aria-hidden />
          </span>
          <Dialog.Title className="text-2xl font-bold text-ink">{hold.title}</Dialog.Title>
          <Dialog.Description className="mt-2 text-[15px] leading-snug text-console-label">{hold.body}</Dialog.Description>
          <div className="mt-6 flex justify-center">
            {hold.action ? (
              <Button asChild size="lg" className="w-full sm:w-auto sm:px-12">
                <Link href={hold.action.href}>{hold.action.label}</Link>
              </Button>
            ) : (
              <Dialog.Close asChild>
                <Button size="lg" className="w-full sm:w-auto sm:px-16">
                  OK
                </Button>
              </Dialog.Close>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
