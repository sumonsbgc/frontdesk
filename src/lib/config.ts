const config = {
	baseUrl: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
	apiUrl:
		process.env.NEXT_PUBLIC_API_URI ||
		"http://backend.stage.metrofrontdesk.test/api",
	paymentMode: process.env.NEXT_PUBLIC_PAYMENT_MODE || "test",
	hospitalityApiUrl: process.env.NEXT_PUBLIC_HOSPITALITY_API_URI,
	hospitalityUrl: process.env.NEXT_PUBLIC_METRO_HOSPITALITY,
	sessionSecret: process.env.NEXT_PUBLIC_SESSION_SECRET,
};

export default config;
