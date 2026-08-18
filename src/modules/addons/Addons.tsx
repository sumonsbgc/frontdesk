import { getAddons } from "../shared/services/getAddons";
import { getReservation } from "../shared/services/getReservation";
import { AddonsClient } from "./AddonsClient";

interface AddonsProps {
  searchParams?: Promise<{ addon?: string }>;
}

const Addons = async ({ searchParams }: AddonsProps) => {
  const params = await searchParams;

  const [{ mainAddons }, reservation] = await Promise.all([
    getAddons(),
    getReservation(),
  ]);

  return (
    <AddonsClient
      addons={mainAddons}
      reservation={reservation}
      selectedAddonSlug={params?.addon}
    />
  );
};

export default Addons;
