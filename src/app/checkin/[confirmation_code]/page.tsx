import { Suspense } from "react";
import { OpenCheckInLink } from "@/modules/auth/components/OpenCheckInLink";

async function LinkFromParams({ params }: PageProps<"/checkin/[confirmation_code]">) {
  const { confirmation_code } = await params;
  return <OpenCheckInLink code={confirmation_code} />;
}

export default function CheckInLinkPage(props: PageProps<"/checkin/[confirmation_code]">) {
  return (
    <Suspense fallback={null}>
      <LinkFromParams {...props} />
    </Suspense>
  );
}
