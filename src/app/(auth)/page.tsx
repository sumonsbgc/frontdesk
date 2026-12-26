import { Suspense } from "react";
import { AuthShell } from "@/modules/auth/components/AuthShell";
import { SignIn } from "@/modules/auth/SignIn";

function single(value: string | string[] | undefined): string | null {
  return typeof value === "string" && value ? value : null;
}

async function SignInFromQuery({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const query = await searchParams;
  return (
    <SignIn next={single(query.next)} presetCode={single(query.confirmation_code)} notice={single(query.notice)} />
  );
}

export default function SignInPage({ searchParams }: PageProps<"/">) {
  return (
    <AuthShell
      title={
        <>
          Enjoy Hassle-Free <strong className="font-bold">Reservation Management</strong>{" "}
          <strong className="font-bold">with</strong> Metro Front Desk
        </>
      }
      lead="Check in online, add extras to your stay and pay any balance before you arrive."
    >
      <Suspense fallback={<div className="h-[260px] rounded-3xl bg-white/60" />}>
        <SignInFromQuery searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
