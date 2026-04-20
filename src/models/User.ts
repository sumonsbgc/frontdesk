export type IUser = {
	_id: string;
	paymentMethodIds: string[];
	phone: string;
	email: string;
	address: {
		street: string;
		city: string;
		country: string;
		countryCode: string;
		zipCode: string;
	};
	fullName: string;
};
