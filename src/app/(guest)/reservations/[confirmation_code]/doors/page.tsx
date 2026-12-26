import { Suspense } from "react";
import { Doors, DoorsSkeleton } from "@/modules/doors/Doors";

export const metadata = { title: "Unlock doors" };

type Props = PageProps<"/reservations/[confirmation_code]/doors">;

async function DoorsFromParams({ params }: Props) {
  const { confirmation_code } = await params;
  return <Doors code={decodeURIComponent(confirmation_code)} />;
}

export default function DoorsPage(props: Props) {
  return (
    <Suspense fallback={<DoorsSkeleton />}>
      <DoorsFromParams {...props} />
    </Suspense>
  );
}
