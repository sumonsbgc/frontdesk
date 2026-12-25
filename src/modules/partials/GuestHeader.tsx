import { LogOut } from "lucide-react";
import { SiteHeader } from "@/components/frontdesk/SiteHeader";
import { getGuestSession } from "@/lib/auth/guest-session";
import { signOut } from "@/modules/auth/actions/auth.actions";

function SignOutButton() {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold text-stone transition-colors hover:bg-blush hover:text-brand"
      >
        <LogOut className="size-4" aria-hidden />
        <span>Sign out</span>
      </button>
    </form>
  );
}

export async function GuestHeader() {
  const session = await getGuestSession();
  const name = session?.guest?.firstName ?? null;

  return (
    <SiteHeader
      home="/reservations"
      actions={
        <>
          {name ? <span className="hidden text-[13.5px] text-stone lg:inline">Hi, {name}</span> : null}
          <SignOutButton />
        </>
      }
    />
  );
}

export function GuestHeaderFallback() {
  return <SiteHeader home="/reservations" />;
}
