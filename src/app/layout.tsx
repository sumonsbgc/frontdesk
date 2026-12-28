import type { Metadata, Viewport } from "next";
import "./globals.css";
import { gotham, sfpro } from "@/assets/fonts/fonts";

export const metadata: Metadata = {
  title: { default: "Metro Frontdesk", template: "%s · Metro Frontdesk" },
  description: "Check in, review your stay and pay for your Metro Hospitality booking.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#f2f2f2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sfpro.variable} ${gotham.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col" suppressHydrationWarning>{children}</body>
    </html>
  );
}
