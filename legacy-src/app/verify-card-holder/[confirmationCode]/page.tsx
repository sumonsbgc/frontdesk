import type { Metadata } from "next";
import { VerifyCardHolderSection } from "@/modules/verify-card-holder/VerifyCardHolderSection";

export const metadata: Metadata = {
  title: "Verify Card Holder",
};

type Props = {
  params: Promise<{ confirmationCode: string }>;
};

export default async function VerifyCardHolderPage({ params }: Props) {
  const { confirmationCode } = await params;
  return <VerifyCardHolderSection confirmationCode={confirmationCode} />;
}
