import React from "react";
// import { verifySession } from "@/lib/session";

const Layout = async ({ children }: { children: React.ReactNode }) => {
	// const { isAuthenticated } = await verifySession();
	return <>{children}</>;
};

export default Layout;
