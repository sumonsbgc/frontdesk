import { Suspense } from "react";
import { Maintenance, MaintenanceSkeleton } from "@/modules/maintenance/Maintenance";

export const metadata = { title: "Maintenance" };

type Props = PageProps<"/reservations/[code]/maintenance">;

async function MaintenanceFromParams({ params }: Props) {
  const { code } = await params;
  return <Maintenance code={decodeURIComponent(code)} />;
}

export default function MaintenancePage(props: Props) {
  return (
    <Suspense fallback={<MaintenanceSkeleton />}>
      <MaintenanceFromParams {...props} />
    </Suspense>
  );
}
