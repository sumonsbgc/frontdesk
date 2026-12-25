import { SiteHeader } from "@/components/frontdesk/SiteHeader";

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
        <section className="w-full max-w-[535px] animate-rise rounded-[28px] bg-white px-5 py-7 shadow-[0_0_11px_0_rgb(151_23_23/0.06)] sm:rounded-[33px] sm:px-8 sm:py-9">
          <div className="text-center">
            {eyebrow ? (
              <p className="mb-2 text-[12px] font-semibold tracking-[0.16em] text-brand uppercase">{eyebrow}</p>
            ) : null}
            <h1 className="text-[24px] leading-[1.25] tracking-[-0.01em] text-ink sm:text-[30px]">{title}</h1>
            <div className="mx-auto mt-3 max-w-[400px] text-[14.5px] leading-relaxed text-stone">{lead}</div>
          </div>
          <div className="mt-7">{children}</div>
        </section>
        <p className="mt-6 max-w-[535px] text-center text-[13px] leading-relaxed text-stone">
          Trouble signing in? Call the frontdesk at{" "}
          <a href="tel:+14803313630" className="font-semibold text-ink underline-offset-4 hover:underline">
            (480) 331-3630
          </a>
          .
        </p>
      </main>
    </>
  );
}
