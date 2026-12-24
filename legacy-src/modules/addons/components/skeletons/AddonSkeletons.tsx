export const AddonSkeletons = () => {
  return (
    <div className="w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
      {Array.from({ length: 8 }).map((_, i) => (
        <AddonSkeleton key={i} />
      ))}
    </div>
  );
};

export const AddonSkeleton = () => {
  return (
    <div className="flex flex-col items-center py-6 sm:py-8 md:py-10 justify-center w-full h-full text-center rounded-2xl border border-gray-100 bg-white animate-pulse">
      <div className="size-12 sm:size-14 lg:size-16 mx-auto mb-3 bg-gray-200 rounded-xl" />
      <div className="h-3 w-20 bg-gray-200 rounded-full" />
      <div className="h-2.5 w-12 bg-gray-100 rounded-full mt-2" />
    </div>
  );
};
