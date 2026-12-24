"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, ShoppingCart } from "lucide-react";
import type { IAddon, IMoreFields } from "@/models/Addon";
import { useCartStore } from "@/store/useCartStore";
import { moneyFormat } from "@/lib/helpers";

interface Props {
  addon: IAddon;
}

const ServiceRequestPanel = ({ addon }: Props) => {
  const router = useRouter();
  const toggleServiceItem = useCartStore((s) => s.toggleServiceItem);
  const serviceItems = useCartStore((s) => s.serviceItems);

  const fields: IMoreFields[] = addon.moreFields ?? [];

  const isChecked = (slug: string) =>
    serviceItems.some((si) => si.slug === slug);

  const totalSelected = serviceItems.reduce((sum, si) => sum + si.amount, 0);

  const handleToggle = (field: IMoreFields) => {
    const lineItem = {
      normalType: field.invoice_item_type,
      title: field.title,
      slug: field.slug,
      hostawaySlug: field.hostaway_slug,
      hostawayTitle: field.hostaway_title,
      amount: Number(field.price),
      description: field.sub_item_description ?? "",
      secondIdentifier: field.second_identifier ?? "",
      realizationDates: [],
    };
    toggleServiceItem(lineItem, !isChecked(field.slug));
  };

  const handleAddToCart = () => {
    router.push("/reservation/cart");
  };

  return (
    <div className="rounded-2xl border border-gray-200 shadow-sm mb-6 bg-white overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
        <button
          type="button"
          onClick={() => router.push("/reservation/manage")}
          className="flex items-center justify-center size-8 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h2 className="text-lg font-semibold text-gray-900">{addon.title}</h2>
      </div>

      <div className="px-5 py-6">
        {addon.description && (
          <div
            className="text-sm text-gray-600 leading-relaxed mb-6 prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: addon.description }}
          />
        )}

        {fields.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            No services available at this time.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3 mb-6">
            {fields.map((field) => (
              <ServiceItem
                key={field.slug}
                field={field}
                selected={isChecked(field.slug)}
                onToggle={() => handleToggle(field)}
              />
            ))}
          </div>
        )}

        {/* Summary + CTA */}
        {serviceItems.length > 0 && (
          <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 mb-5 space-y-2">
            {serviceItems.map((si) => (
              <div key={si.slug} className="flex justify-between text-sm">
                <span className="text-gray-600">{si.title}</span>
                <span className="font-medium text-gray-800">
                  {moneyFormat(si.amount)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t border-gray-200 font-bold text-gray-900">
              <span>Total</span>
              <span className="text-brand">{moneyFormat(totalSelected)}</span>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={serviceItems.length === 0}
          className="w-full bg-brand text-white rounded-full py-3 font-semibold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ShoppingCart className="w-4 h-4" />
          {serviceItems.length > 0
            ? `Add Services (${moneyFormat(totalSelected)})`
            : "Select Services Above"}
        </button>
      </div>
    </div>
  );
};

export default ServiceRequestPanel;

/* ── Service Item ─────────────────────────────────────────── */

function ServiceItem({
  field,
  selected,
  onToggle,
}: {
  field: IMoreFields;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center justify-between px-4 py-3 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 cursor-pointer transition-colors text-left w-full"
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
            selected
              ? "bg-brand text-white"
              : "border-2 border-gray-300 bg-white"
          }`}
        >
          {selected && <Check className="w-3 h-3" strokeWidth={2.5} />}
        </div>
        <span className="text-sm text-gray-800 font-normal">
          {field.title}
          {Number(field.price) > 0 && (
            <span className="text-gray-500 ml-1">
              ({moneyFormat(Number(field.price))})
            </span>
          )}
        </span>
      </div>
    </button>
  );
}
