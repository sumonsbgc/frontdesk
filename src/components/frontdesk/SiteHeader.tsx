import { HospitalityMark, Wordmark } from "./Wordmark";

export function SiteHeader({ home = "/", actions }: { home?: string; actions?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/70 bg-console/85 shadow-[0_8px_18px_-10px_rgb(163_165_184/0.6)] backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1296px] items-center justify-between gap-4 px-4 sm:h-[75px] sm:px-6">
        <Wordmark href={home} />
        <div className="flex items-center gap-2 sm:gap-4">
          <HospitalityMark className="hidden sm:block" />
          {actions}
        </div>
      </div>
    </header>
  );
}
