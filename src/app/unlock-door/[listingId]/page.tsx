import type { Metadata } from "next";
import { UnlockDoorSection } from "@/modules/unlock-door/UnlockDoorSection";

export const metadata: Metadata = {
  title: "Unlock Door",
};

type Props = {
  params: Promise<{ listingId: string }>;
};

export default async function UnlockDoorPage({ params }: Props) {
  const { listingId } = await params;
  return <UnlockDoorSection listingId={listingId} />;
}
