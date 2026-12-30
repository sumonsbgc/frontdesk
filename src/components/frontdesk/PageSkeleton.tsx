export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex w-full flex-col gap-6 px-4 pt-6 pb-14 sm:gap-8 sm:px-2 sm:pt-4">
      <div className="flex flex-col gap-3">
        <span className="h-4 w-28 animate-pulse rounded-full neu-well" />
        <span className="h-10 w-72 max-w-full animate-pulse rounded-full neu-well sm:h-12" />
        <span className="h-4 w-48 animate-pulse rounded-full neu-well" />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-7">
        {Array.from({ length: 4 }, (_, index) => (
          <span key={index} className="h-[176px] animate-pulse rounded-[28px] key-surface shadow-key sm:h-[226px]" />
        ))}
      </div>
    </div>
  );
}
