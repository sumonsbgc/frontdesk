import { Suspense } from "react";
import { OpenCheckInLink } from "@/modules/auth/components/OpenCheckInLink";

async function LinkFromParams({ params, searchParams }: PageProps<"/checkin/[code]">) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  const token = typeof query.t === "string" ? query.t : null;
  return <OpenCheckInLink code={code} token={token} />;
}

export default function CheckInLinkPage(props: PageProps<"/checkin/[code]">) {
  return (
    <Suspense fallback={null}>
      <LinkFromParams {...props} />
    </Suspense>
  );
}
