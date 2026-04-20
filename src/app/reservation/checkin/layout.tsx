import React from "react";

// CheckinShell is instantiated per-page in [confirmationCode]/page.tsx
// so each confirmation code gets its own isolated form state.
// This layout is intentionally minimal.
const CheckinLayout = ({ children }: { children: React.ReactNode }) => {
	return <>{children}</>;
};

export default CheckinLayout;
