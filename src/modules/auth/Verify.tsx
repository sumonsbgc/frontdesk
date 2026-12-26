import { redirect } from "next/navigation";
import { SIGN_IN_PATH } from "@/lib/auth/constants";
import { getPendingSignIn } from "@/lib/auth/guest-session";
import { AuthShell } from "./components/AuthShell";
import { CodeEntry } from "./components/CodeEntry";

export async function Verify({ searchParams }: { searchParams: PageProps<"/verify">["searchParams"] }) {
  const [pending, query] = await Promise.all([getPendingSignIn(), searchParams]);
  const next = typeof query.next === "string" && query.next ? query.next : null;

  if (!pending) redirect(SIGN_IN_PATH);

  return (
    <AuthShell
      eyebrow="Check your email"
      title="Enter your 6-digit code"
      lead={
        <>
          If <span className="font-semibold text-ink">{pending.email}</span> has a current or upcoming booking, a code
          is on its way. It works for 15 minutes.
        </>
      }
    >
      <CodeEntry next={next} sentTo={pending.email} />
    </AuthShell>
  );
}
