export default function AuthLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-12">
			{/* Decorative background blobs */}
			<div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
				<div className="absolute -top-40 -right-40 w-150 h-[600px] rounded-full bg-brand/5 blur-3xl" />
				<div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-brand/4 blur-3xl" />
				<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-white/40 blur-3xl" />
			</div>
			{children}
		</div>
	);
}
