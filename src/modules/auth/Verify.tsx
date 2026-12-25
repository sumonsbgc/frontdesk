import { redirect } from "next/navigation";
import { SIGN_IN_PATH } from "@/lib/auth/constants";
import { getPendingSignIn } from "@/lib/auth/guest-session";
import { AuthShell } from "./components/AuthShell";
import { CodeEntry } from "./components/CodeEntry";
import { IdentityForm } from "./components/IdentityForm";

export async function Verify({ searchParams }: { searchParams: PageProps<"/verify">["searchParams"] }) {
  const [pending, query] = await Promise.all([getPendingSignIn(), searchParams]);
  const next = typeof query.next === "string" && query.next ? query.next : null;

  if (!pending) redirect(SIGN_IN_PATH);

  if (pending.kind === "identity") {
    return (
      <AuthShell
        eyebrow={`Booking ${pending.confirmationCode}`}
        title="Confirm it's your booking"
        lead="This booking has no email on file, so confirm the last name and check-in date instead."
      >
        <IdentityForm next={next} />
      </AuthShell>
    );
  }

  const sentTo = pending.kind === "email" ? pending.email : pending.maskedEmail;

  return (
    <AuthShell
      eyebrow={pending.kind === "email" ? "Check your email" : `Booking ${pending.confirmationCode}`}
      title="Enter your 6-digit code"
      lead={
        pending.kind === "email" ? (
          <>
            If <span className="font-semibold text-ink">{sentTo}</span> has a current or upcoming booking, a code is on
            its way. It works for 15 minutes.
          </>
        ) : (
          <>
            We sent a code to <span className="font-semibold text-ink">{sentTo}</span>, the email on this booking. It
            works for 15 minutes.
          </>
        )
      }
    >
      <CodeEntry next={next} sentTo={sentTo} />
    </AuthShell>
  );
}
