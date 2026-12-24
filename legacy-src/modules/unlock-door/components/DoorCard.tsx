"use client";

import { useActionState } from "react";
import { KeyRound, CheckCircle2, AlertCircle } from "lucide-react";
import { NeuButton, NeuCard } from "@/components/ui/neumorphic";
import type { Door } from "../services/getDoors";
import { unlockDoor } from "../services/unlockDoor";

type State = { success: boolean; message?: string };
const initial: State = { success: false };

type Props = { door: Door };

export const DoorCard = ({ door }: Props) => {
  const [state, formAction, pending] = useActionState(unlockDoor, initial);

  return (
    <NeuCard className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-brand/10 text-brand flex items-center justify-center">
          <KeyRound className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{door.name}</p>
          <p className="text-xs text-gray-400">
            {door.online === false
              ? "Offline"
              : typeof door.battery === "number"
                ? `Battery ${door.battery}%`
                : "Ready"}
          </p>
        </div>
      </div>

      <form action={formAction}>
        <input type="hidden" name="lock_id" value={door.lock_id} />
        <NeuButton
          type="submit"
          variant="primary"
          className="w-full"
          disabled={pending || door.online === false}
        >
          {pending ? "Unlocking…" : "Unlock"}
        </NeuButton>
      </form>

      {state.message && state.success && (
        <p className="flex items-center gap-2 text-xs text-green-600">
          <CheckCircle2 className="w-3.5 h-3.5" /> {state.message}
        </p>
      )}
      {state.message && !state.success && (
        <p className="flex items-center gap-2 text-xs text-red-600">
          <AlertCircle className="w-3.5 h-3.5" /> {state.message}
        </p>
      )}
    </NeuCard>
  );
};
