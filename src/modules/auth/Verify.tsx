import Image from "next/image";
import Link from "next/link";
import { ResendCode } from "./components";
import { VerifyForm } from "./components/VerifyForm";

const Verify = () => {
	return (
		<div className="w-full max-w-md mx-auto step-enter">
			{/* Logo */}
			<div className="flex justify-center mb-8">
				<Link href="/">
					<Image
						src="/icons/frontdesk-logo.svg"
						width={180}
						height={48}
						alt="Metro Frontdesk"
						className="w-auto h-11 object-contain"
						priority
					/>
				</Link>
			</div>

			{/* Card */}
			<div className="bg-white rounded-3xl shadow-card px-8 pt-8 pb-9 border border-gray-100">
				{/* Icon */}
				<div className="flex justify-center mb-5">
					<div className="w-16 h-16 rounded-2xl bg-brand/8 flex items-center justify-center">
						<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-8 h-8 text-brand">
							<path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
						</svg>
					</div>
				</div>

				{/* Heading */}
				<div className="text-center mb-8">
					<h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight mb-2">
						Check your email
					</h1>
					<p className="text-gray-500 text-sm leading-relaxed">
						We sent a verification code to your email. Enter it below to continue.
					</p>
				</div>

				<VerifyForm />
				<div className="mt-4">
					<ResendCode label="Resend Code" />
				</div>
			</div>

			<p className="text-center text-xs text-gray-400 mt-6">
				Wrong email?{" "}
				<Link href="/" className="text-brand font-semibold hover:underline">
					Go back
				</Link>
			</p>
		</div>
	);
};

export default Verify;
