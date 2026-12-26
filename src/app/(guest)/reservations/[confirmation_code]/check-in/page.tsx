import { Suspense } from "react";
import { CheckIn, CheckInSkeleton } from "@/modules/check-in/CheckIn";

export const metadata = { title: "Online check-in" };

type Props = PageProps<"/reservations/[confirmation_code]/check-in">;

async function CheckInFromParams({ params, searchParams }: Props) {
  const [{ confirmation_code }, query] = await Promise.all([params, searchParams]);
  return (
    <CheckIn
      code={decodeURIComponent(confirmation_code)}
      justSubmitted={query.checkin === "done"}
      extrasFailed={query.extras === "failed"}
    />
  );
}

export default function CheckInPage(props: Props) {
  return (
    <Suspense fallback={<CheckInSkeleton />}>
      <CheckInFromParams {...props} />
    </Suspense>
  );
}
