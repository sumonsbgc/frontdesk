import { GuestShell } from "@/modules/partials/GuestShell";

export default function PaymentLayout({ children }: LayoutProps<"/">) {
  return <GuestShell>{children}</GuestShell>;
}
