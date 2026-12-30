import { Suspense } from "react";
import { Deposit, DepositSkeleton } from "@/modules/deposit/Deposit";

export const metadata = { title: "Security deposit" };

type Props = PageProps<"/reservations/[confirmation_code]/deposit">;

async function DepositFromParams({ params }: Props) {
  const { confirmation_code } = await params;
  return <Deposit code={decodeURIComponent(confirmation_code)} />;
}

export default function DepositPage(props: Props) {
  return (
    <Suspense fallback={<DepositSkeleton />}>
      <DepositFromParams {...props} />
    </Suspense>
  );
}
