import { SiteHeader } from "@/components/frontdesk/SiteHeader";
import { SUPPORT_PHONE } from "@/modules/catalog/addons";
import { SupportTile } from "@/modules/catalog/components/SupportTile";

type AuthShellProps = {
  title: React.ReactNode;
  lead: React.ReactNode;
  eyebrow?: string;
  children: React.ReactNode;
};

export function AuthShell({ title, lead, eyebrow, children }: AuthShellProps) {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center px-4 pt-6 pb-10 sm:justify-center sm:pt-10">
        <section className="w-full max-w-[535px] animate-rise rounded-[32px] neu-card px-5 py-8 sm:rounded-[36px] sm:px-9 sm:py-11">
          <div className="text-center">
            {eyebrow ? (
              <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-console-label uppercase sm:text-xs">{eyebrow}</p>
            ) : null}
            <h1 className="font-display text-[24px] leading-[1.2] tracking-[-0.02em] text-ink sm:text-[32px]">{title}</h1>
            <div className="mx-auto mt-3 max-w-[400px] text-[14.5px] leading-relaxed text-console-label">{lead}</div>
          </div>
          <div className="mt-7">{children}</div>
        </section>
        <p className="mt-6 max-w-[535px] text-center text-[13px] leading-relaxed text-console-label">
          Trouble signing in? Call the frontdesk at{" "}
          <SupportTile channel="call" phone={SUPPORT_PHONE} className="font-semibold text-ink underline-offset-4 hover:underline">
            (480) 331-3630
          </SupportTile>
          .
        </p>
      </main>
    </>
  );
}
