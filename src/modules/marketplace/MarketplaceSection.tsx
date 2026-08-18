import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { NeuCard, NeuPageHeader } from "@/components/ui/neumorphic";
import { getProducts } from "./services/getProducts";

type Props = {
  reservationId?: string;
  listingId?: string;
};

const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

export const MarketplaceSection = async ({ reservationId, listingId }: Props) => {
  const products = await getProducts({ reservationId, listingId });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <NeuPageHeader
        title="Marketplace"
        subtitle="Add-ons and extras curated for your stay."
      />

      {products.length === 0 ? (
        <NeuCard className="text-center py-16">
          <div className="w-14 h-14 rounded-full bg-white/50 flex items-center justify-center mx-auto mb-3 text-gray-400">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium">No products yet</p>
          <p className="text-xs text-gray-400 mt-1">
            Check back soon — new items are added regularly.
          </p>
        </NeuCard>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.map((product) => (
            <Link
              key={product.id}
              href={{
                pathname: `/marketplace/${product.id}`,
                query: { rid: reservationId, lid: listingId },
              }}
              className="group"
            >
              <NeuCard className="p-0 overflow-hidden h-full flex flex-col">
                <div className="relative w-full aspect-square bg-white/40 overflow-hidden">
                  {product.images?.[0] ? (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <ShoppingBag className="w-10 h-10" />
                    </div>
                  )}
                </div>
                <div className="p-4 flex flex-col gap-1 flex-1">
                  <p className="text-sm font-semibold line-clamp-2">
                    {product.name}
                  </p>
                  <p className="text-xs text-gray-400 line-clamp-1">
                    {product.category ?? "Marketplace"}
                  </p>
                  <p className="mt-auto pt-2 text-sm font-bold text-brand">
                    {formatPrice(product.price)}
                  </p>
                </div>
              </NeuCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
