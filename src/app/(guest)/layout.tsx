import { GuestShell } from "@/modules/partials/GuestShell";

export default function GuestLayout({ children }: LayoutProps<"/">) {
  return <GuestShell>{children}</GuestShell>;
}
