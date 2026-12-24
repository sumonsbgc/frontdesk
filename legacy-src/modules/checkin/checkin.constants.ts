export type HouseRule = { name: string; label: string };

export const HOUSE_RULES: HouseRule[] = [
	{
		name: "no_smoking",
		label: "Absolutely no smoking on the property, no exceptions",
	},
	{ name: "no_parties", label: "No Events or Parties" },
	{
		name: "no_pets",
		label: "No Pets allowed unless you pay all applicable pet fees",
	},
	{ name: "no_outside_guests", label: "No outside guests" },
	{
		name: "no_drugs",
		label: "Absolutely no drug use at the property. Zero tolerance policy",
	},
	{
		name: "checkout_time",
		label: "Checkout time is 10AM unless you purchase late check out",
	},
	{
		name: "no_marijuna",
		label: "Marijuana usage on property, inside or outside is strictly prohibited.",
	},
	{
		name: "guest_vehicles",
		label: "Guests must park forward so that drivers license is visible. Guest is allowed one registered vehicle per guest.",
	},
];

export const ADDITIONAL_RULES: string[] = [
	"Please respect check-in and checkout times.",
	"Avoid extra cleaning fees by keeping the place in good condition throughout your stay.",
	"Any infraction of the house rules may result in eviction without refund.",
	"Only one vehicle parking per guest. RV, trailer, commercial or inoperable vehicles will be towed at owner's expense.",
];

export const VEHICLE_PLATFORMS = new Set(["tempe", "chandler", "phoenix"]);

export const AIRBNB_PLATFORMS = ["airbnb", "airbnb2"];

export const CHECKIN_STEPS = [
	{ label: "Basic Info", step: 0 },
	{ label: "House Rules", step: 1 },
	{ label: "Verify ID", step: 2 },
	{ label: "Deposit", step: 3 },
] as const;

export const DEFAULT_VEHICLE = { vehicle_number: "", vehicle_type: "" };
export const DEFAULT_GUEST = { full_name: "", email: "" };
export const DEFAULT_PET = { pet_type: "" };

export const RENTAL_AGREEMENT = `This Rental Agreement ("Agreement") is entered into between Metro Frontdesk ("Host") and the Guest ("Guest"). By proceeding, Guest agrees to the following terms:

1. OCCUPANCY: The property may only be occupied by the registered guests. Unauthorized guests are strictly prohibited.

2. CHECK-IN / CHECK-OUT: Guest agrees to abide by the specified check-in and check-out times. Late checkout without prior approval may result in additional charges.

3. PROPERTY CARE: Guest agrees to maintain the property in good condition. Guest is responsible for any damages beyond normal wear and tear.

4. NOISE & NEIGHBORS: Guest agrees to maintain reasonable noise levels and respect neighboring properties at all times.

5. SMOKING & SUBSTANCES: Smoking, vaping, and the use of marijuana or any illegal substances are strictly prohibited on the premises.

6. PETS: Pets are only allowed if explicitly authorized and applicable fees have been paid. Unauthorized pets will result in additional charges.

7. PARTIES & EVENTS: Parties, events, and gatherings beyond the registered guest count are strictly prohibited.

8. LIABILITY: The Host is not responsible for any injury, loss, or damage to Guest's personal belongings during the stay.

9. EARLY TERMINATION: Violation of any house rules may result in immediate termination of the reservation without refund.

By signing below, you acknowledge that you have read, understood, and agree to abide by all terms of this agreement and the listed house rules.`;

export const ACCEPTED_FILE_TYPES = [
	"image/jpeg",
	"image/png",
	"application/pdf",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
