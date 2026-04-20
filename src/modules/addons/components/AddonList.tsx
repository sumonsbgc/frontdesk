import { IAddon } from "@/models/Addon";
import Addon from "./Addon";

interface AddonListProps {
	addons: Map<string, IAddon>;
	onAddonClick: (addon: IAddon) => void;
}

const AddonList = ({ addons, onAddonClick }: AddonListProps) => {
	return (
		<div className="w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
			{Array.from(addons.values()).map((addon) => (
				<Addon key={addon.slug} addon={addon} onClick={() => onAddonClick(addon)} />
			))}
		</div>
	);
};

export default AddonList;
