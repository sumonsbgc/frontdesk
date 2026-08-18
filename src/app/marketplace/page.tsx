import type { Metadata } from "next";
import { MarketplaceSection } from "@/modules/marketplace/MarketplaceSection";

export const metadata: Metadata = {
  title: "Marketplace",
};

type Props = {
  searchParams: Promise<{ rid?: string; lid?: string }>;
};

export default async function MarketplacePage({ searchParams }: Props) {
  const { rid, lid } = await searchParams;
  return <MarketplaceSection reservationId={rid} listingId={lid} />;
}
