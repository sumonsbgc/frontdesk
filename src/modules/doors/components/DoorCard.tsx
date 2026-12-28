"use client";

import { useEffect, useState, useTransition } from "react";
import { Dialog } from "radix-ui";
import { Building2, DoorClosed, DoorOpen, LoaderCircle, X } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { runAction } from "@/lib/api/errors/runAction";
import { cn } from "@/lib/utils";
import { unlockDoorAction } from "../actions/doors.actions";
import type { ApiDoor } from "../types";

const OPENED_FOR_MS = 9000;

type Opened = { pressButton: boolean } | null;

export function DoorCard({ code, door }: { code: string; door: ApiDoor }) {
  const [pending, startTransition] = useTransition();
  const [opened, setOpened] = useState<Opened>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const Icon = door.kind === "main" ? DoorClosed : Building2;

  useEffect(() => {
    if (!opened) return;
    const timer = setTimeout(() => setOpened(null), OPENED_FOR_MS);
    return () => clearTimeout(timer);
  }, [opened]);

  const open = () => {
    setError(null);
    startTransition(async () => {
      const result = await runAction(() => unlockDoorAction(code, door.id));
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setOpened({ pressButton: result.data.press_button });
      setDialogOpen(true);
    });
  };

  return (
    <li
      className={cn(
        "flex flex-col items-center gap-2 rounded-[24px] px-2 py-4 text-center transition-[box-shadow] sm:p-5",
        opened ? "bg-console shadow-key-pressed" : "key-surface shadow-key",
      )}
    >
      <span className={cn("flex size-12 items-center justify-center rounded-full sm:size-14", opened ? "neu-well text-done" : "neu-well text-brand")}>
        {opened ? <DoorOpen className="size-6" aria-hidden /> : <Icon className="size-6" aria-hidden />}
      </span>
      <h3 className="mb-1 min-h-[2.5em] text-[13.5px] leading-tight font-semibold text-ink sm:text-base">{door.name}</h3>
      <button
        type="button"
        onClick={open}
        disabled={pending}
        aria-live="polite"
        className={cn(
          "mt-auto inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full px-3 text-[14px] font-semibold transition-[box-shadow,color,background-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait",
          opened ? "neu-well text-done" : "key-surface text-brand shadow-key-sm hover:bg-brand hover:text-white hover:shadow-capsule",
        )}
      >
        {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
        {pending ? "Unlocking…" : opened ? "Opened" : "Open door"}
      </button>
      {error ? (
        <p role="alert" className="text-[12.5px] leading-snug text-brand-deep">
          {error}
        </p>
      ) : null}

      <Dialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-[rgb(15_15_25/0.45)]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-[400px] -translate-x-1/2 -translate-y-1/2 animate-rise rounded-[28px] key-surface p-6 text-center shadow-2xl focus-visible:outline-none sm:p-8">
            <Dialog.Close
              aria-label="Close"
              className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full text-console-label transition-colors hover:bg-white/60 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
            >
              <X className="size-[18px]" aria-hidden />
            </Dialog.Close>
            <span className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full neu-well text-done">
              <DoorOpen className="size-7" aria-hidden />
            </span>
            <Dialog.Title className="text-2xl font-bold text-ink">{door.name} is unlocked</Dialog.Title>
            <Dialog.Description className="mt-2 text-[15px] leading-snug text-console-label">
              {opened?.pressButton
                ? "Press any button on the lock keypad, then open the door. It locks again in a few seconds."
                : "Open the door now. It locks again in a few seconds."}
            </Dialog.Description>
            <Dialog.Close asChild>
              <Button size="lg" className="mt-6 w-full sm:w-auto sm:px-16">
                Done
              </Button>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </li>
  );
}
