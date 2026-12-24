import { DoorClosed } from "lucide-react";
import { NeuCard, NeuPageHeader } from "@/components/ui/neumorphic";
import { getDoors } from "./services/getDoors";
import { DoorCard } from "./components/DoorCard";

type Props = { listingId: string };

export const UnlockDoorSection = async ({ listingId }: Props) => {
  const doors = await getDoors(listingId);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <NeuPageHeader
        title="Unlock Door"
        subtitle="Tap a door to send a remote unlock command."
      />

      {doors.length === 0 ? (
        <NeuCard className="text-center py-12">
          <div className="w-14 h-14 rounded-full bg-white/50 flex items-center justify-center mx-auto mb-3 text-gray-400">
            <DoorClosed className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium">No doors available</p>
          <p className="text-xs text-gray-400 mt-1">
            We couldn&apos;t find any smart locks for this listing.
          </p>
        </NeuCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {doors.map((door) => (
            <DoorCard key={door.id || door.lock_id} door={door} />
          ))}
        </div>
      )}
    </div>
  );
};
