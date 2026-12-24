import React, { createContext, useState } from "react";
const ModalContext = createContext({});

const ModalProvider = ({ children }: { children: React.ReactNode }) => {
	const [] = useState({ type: null, props: {} });

	return <ModalContext.Provider value={{}}>{children}</ModalContext.Provider>;
};

export default ModalProvider;
