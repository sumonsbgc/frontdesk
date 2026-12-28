"use client";

import { Activity, useState } from "react";
import { FormNotice } from "@/components/frontdesk/FormNotice";
import { cn } from "@/lib/utils";
import { BookingCodeForm } from "./components/BookingCodeForm";
import { EmailForm } from "./components/EmailForm";

type Way = "email" | "booking";

const WAYS: { value: Way; label: string }[] = [
  { value: "email", label: "Email" },
  { value: "booking", label: "Confirmation code" },
];

const NOTICES: Record<string, string> = {
  expired: "You were signed out. Sign in again to continue.",
  "link-closed":
    "We could not find a current booking with that confirmation code. Check the confirmation code or sign in with your email.",
  unavailable: "We couldn't open your check-in form just now. Try again in a moment.",
};

type SignInProps = {
  next: string | null;
  presetCode: string | null;
  notice: string | null;
};

export function SignIn({ next, presetCode, notice }: SignInProps) {
  const [way, setWay] = useState<Way>(presetCode ? "booking" : "email");
  const noticeText = notice ? NOTICES[notice] : null;

  return (
    <div className="flex flex-col gap-6">
      {noticeText ? <FormNotice tone="error">{noticeText}</FormNotice> : null}
      <div
        role="tablist"
        aria-label="How to find your booking"
        className="grid grid-cols-2 rounded-full neu-well p-1.5"
      >
        {WAYS.map((option) => (
          <button
            key={option.value}
            id={`way-${option.value}`}
            role="tab"
            type="button"
            aria-selected={way === option.value}
            aria-controls={`panel-${option.value}`}
            onClick={() => setWay(option.value)}
            className={cn(
              "h-10 rounded-full text-[13.5px] font-semibold transition-[box-shadow,color]",
              way === option.value ? "key-surface text-ink shadow-key-sm" : "text-console-label hover:text-ink",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
      <Activity mode={way === "email" ? "visible" : "hidden"}>
        <div role="tabpanel" id="panel-email" aria-labelledby="way-email">
          <EmailForm next={next} />
        </div>
      </Activity>
      <Activity mode={way === "booking" ? "visible" : "hidden"}>
        <div role="tabpanel" id="panel-booking" aria-labelledby="way-booking">
          <BookingCodeForm next={next} presetCode={presetCode} />
        </div>
      </Activity>
    </div>
  );
}
