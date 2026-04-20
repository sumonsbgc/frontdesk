import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "./components";

const Login = () => {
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
				{/* Heading */}
				<div className="text-center mb-8">
					<h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight mb-2">
						Welcome back
					</h1>
					<p className="text-gray-500 text-sm leading-relaxed">
						Enter your email or confirmation code to get a verification code
					</p>
				</div>

				<LoginForm />

				{/* Footer note */}
				<p className="text-xs text-gray-400 text-center mt-6 leading-relaxed">
					By continuing, you agree to Metro Frontdesk&apos;s{" "}
					<span className="text-brand font-medium">Terms of Service</span>
				</p>
			</div>

			{/* Bottom branding */}
			<p className="text-center text-xs text-gray-400 mt-6">
				Powered by{" "}
				<Link
					href={"/"}
					className="text-brand font-semibold hover:underline"
				>
					Metro Front Desk
				</Link>
			</p>
		</div>
	);
};

export default Login;
