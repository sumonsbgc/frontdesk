import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { sfpro } from "@/fonts/font";
import { Header } from "@/modules/partials/Header";
import { ModalProvider } from "@/lib/modal/ModalProvider";
import { QueryProvider } from "@/providers/QueryProvider";

const HeaderSkeleton = () => (
	<header className="bg-white/95 backdrop-blur-md h-[70px] sm:h-[80px] sticky top-0 z-30 border-b border-gray-100">
		<div className="container mx-auto h-full flex items-center justify-between px-4">
			<div className="w-36 h-9 bg-gray-100 animate-pulse rounded-lg" />
			<div className="w-36 h-9 bg-gray-100 animate-pulse rounded-lg hidden md:block" />
		</div>
	</header>
);

export const metadata: Metadata = {
	title: "Metro Frontdesk",
	description: "Metro Frontdesk — Hassle-Free Reservation Management",
};

export default async function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body className={`${sfpro.variable} font-sans antialiased`}>
				<QueryProvider>
					<ModalProvider>
						<Suspense fallback={<HeaderSkeleton />}>
							<Header />
						</Suspense>
						{children}
					</ModalProvider>
				</QueryProvider>
			</body>
		</html>
	);
}
