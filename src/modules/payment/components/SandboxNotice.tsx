import { FlaskConical } from "lucide-react";

export function SandboxNotice() {
  return (
    <p className="flex items-start gap-2 text-[13.5px] text-ink">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
      Sandbox mode: no card is needed and nothing is charged. Just press Pay.
    </p>
  );
}
