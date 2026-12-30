import { PriceSlip, SlipItem, SlipItems, SlipSum, SlipSums, SlipTotal } from "@/components/frontdesk/PriceSlip";
import { formatMoney } from "@/lib/utils";
import { itemsTotal } from "../extras";
import type { ExtrasPreview } from "../hooks/useExtrasPreview";
import type { ExtraItem, ProtectionOption } from "../types";

type OrderFolioProps = {
  items: ExtraItem[];
  deposit?: ProtectionOption | null;
  preview: ExtrasPreview;
};

export function OrderFolio({ items, deposit = null, preview }: OrderFolioProps) {
  const loading = preview.status === "loading";
  const failed = preview.status === "failed";
  const quote = preview.status === "ready" ? preview.quote : null;
  const empty = items.length === 0 && !deposit;

  return (
    <PriceSlip
      busy={loading}
      footer={
        <>
          {items.length > 0 ? <SlipTotal label={failed ? "Before taxes" : "Total"} amount={formatMoney(quote?.dueNow ?? itemsTotal(items))} loading={loading} /> : null}
          {failed ? <p className="mt-2.5 text-[13px] text-console-label">You will see the taxes before you pay.</p> : null}
          <p role="status" className="sr-only">
            {loading ? "Calculating taxes" : ""}
          </p>
        </>
      }
    >
      {empty ? (
        <p className="py-3 text-center text-[14px] text-console-label">Nothing chosen. Pick an item to see its price.</p>
      ) : (
        <SlipItems>
          {items.map((item) => (
            <SlipItem key={item.line.itemId} name={item.name} detail={item.detail} amount={formatMoney(item.amount)} />
          ))}
          {deposit ? <SlipItem name={deposit.title} detail="Held on your card, not charged" amount={formatMoney(deposit.amount)} muted /> : null}
        </SlipItems>
      )}
      {items.length > 0 && !failed ? (
        <SlipSums>
          <SlipSum label="Subtotal" amount={formatMoney(quote?.subTotal ?? itemsTotal(items))} loading={loading} />
          <SlipSum label="Taxes" amount={formatMoney(quote?.totalTax ?? 0)} loading={loading} />
        </SlipSums>
      ) : null}
    </PriceSlip>
  );
}
