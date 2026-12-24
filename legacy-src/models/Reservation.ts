export type Guest = {
	email: string;
	firstName: string;
	fullName: string;
	hometown: string;
	lastName: string;
	phone: string;
	picture: {
		Thumbnail: string;
	};
	_id: string;
};

export type IdentityDoc = {
	id: string;
	mime_type: string;
	status: number;
	temp_file_url: string;
	title: string;
};

export type Selfie = {
	id: string;
	mime_type: string;
	status: number;
	temp_file_url: string;
	title: string;
};

export type InvoiceItem = {
	amount: number;
	baseAmount?: number;
	currency: string;
	internalIndex: number;
	isLocked: boolean;
	normalType: string;
	secondIdentifier?: string;
	origin: string;
	refId: string;
	title: string;
	type: string;
	_id: string;
};

export type MTL = {
	c: [];
	hdb4: number;
	lmcn: boolean;
	_id: string;
	p: string;
};

export type Listing = {
	address: string;
	bedrooms: number;
	beds: number;
	city: string;
	mtl: string;
	nickname: string;
	picture: string;
	propertyType: string;
	roomType: string;
	room_type: string;
	state: string;
	title: string;
};

export type chargebacks = {
	amount: number;
};

export type Payment = {
	amount: number;
	attempts: [];
	authorizationHoldCaptures: [];
	chargebacksData: { chargebacks: chargebacks[] };
	createdAt: string;
	currency: string;
	guestId: string;
	isAuthorizationHold: boolean;
	isSecurityDeposit: boolean;
	paidAt: string;
	paymentMethodId: string;
	paymentMethodStatus: string;
	receiptId: number;
	receiptTargets: [];
	refunds: [];
	shouldBePaidAt: string;
	status: string;
	_id: string;
};

export type ReservationTree = {
	id: string;
	reservationId: string;
	check_in: string;
	check_out: string;
};

export type PaymentProviderIds = {
	payment_provider: string;
	payment_provider_id: string;
	stripe_publishable_key: null | string;
};

export type Reservation = {
	id: string;
	actualBalanceDue: number;
	pay_later_amount: number;
	additionalGuestCount: number;
	additionalGuestList: string[];
	checkIn: string;
	checkOut: string;
	checkinFormStatus: number;
	confirmationCode: string;
	guest: Guest;
	fareAccommodationAdjusted: number;
	guestsCount: number;
	identityDocs: IdentityDoc[];
	selfies: Selfie[];
	invoiceItems: InvoiceItem[];
	listing: Listing;
	listingId: string;
	payments: Payment[];
	paymentProviderIds: PaymentProviderIds;
	petCount: number;
	petTypes: string[];
	vehicleCount?: number;
	vehicleList?: { vehicle_number: string; vehicle_type: string }[];
	platform: string;
	reservationSource: string;
	remote_lock_detail: string[];
	reservation_tree: ReservationTree[];
	status: string;
	createdAt: string;
};
