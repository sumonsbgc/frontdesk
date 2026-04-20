"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  Calendar,
  Hash,
  CreditCard,
  Receipt,
  CheckCircle,
  Clock,
} from "lucide-react";
import type { Reservation } from "@/models/Reservation";
import { formatDate, moneyFormat } from "@/lib/helpers";

type Props = {
  reservation: Reservation;
};

export const ReservationDetail = ({ reservation }: Props) => {
  const router = useRouter();
  const {
    listing,
    confirmationCode,
    checkIn,
    checkOut,
    status,
    invoiceItems,
    payments,
  } = reservation;

  const isConfirmed =
    status?.toLowerCase() === "confirmed" ||
    status?.toLowerCase() === "checked_in";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Back button */}
      <button
        type="button"
        onClick={() => router.push("/reservations")}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Reservations
      </button>

      {/* Property banner */}
      {listing?.picture && (
        <div className="relative w-full h-48 sm:h-64 rounded-2xl overflow-hidden mb-6">
          <Image
            src={listing.picture}
            alt={listing.title || listing.nickname || "Property"}
            fill
            className="object-cover"
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5">
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              {listing.title || listing.nickname}
            </h1>
            {listing.address && (
              <p className="text-sm text-white/80 mt-0.5">{listing.address}</p>
            )}
          </div>
        </div>
      )}

      {/* Reservation info bar */}
      <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5 mb-6">
        <div className="flex flex-wrap gap-6">
          <div className="flex items-center gap-2">
            <Hash className="w-4 h-4 text-gray-400" />
            <div>
              <span className="text-xs text-gray-400 block">Confirmation</span>
              <span className="text-sm font-bold text-gray-800">
                {confirmationCode}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-brand" />
            <div>
              <span className="text-xs text-gray-400 block">Check-in</span>
              <span className="text-sm font-bold text-gray-800">
                {formatDate(checkIn)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-brand" />
            <div>
              <span className="text-xs text-gray-400 block">Check-out</span>
              <span className="text-sm font-bold text-gray-800">
                {formatDate(checkOut)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${isConfirmed ? "bg-green-500" : "bg-gray-400"}`}
            />
            <div>
              <span className="text-xs text-gray-400 block">Status</span>
              <span
                className={`text-sm font-bold ${isConfirmed ? "text-green-600" : "text-gray-600"}`}
              >
                {status || "Unknown"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Invoice Items */}
        <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <Receipt className="w-4 h-4 text-gray-400" />
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
              Invoice Items
            </h3>
          </div>

          {invoiceItems && invoiceItems.length > 0 ? (
            <div className="divide-y divide-gray-50">
              {invoiceItems.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between px-5 py-3.5"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-gray-400">{item.type}</p>
                  </div>
                  <span className="text-sm font-bold text-gray-900 ml-4">
                    {moneyFormat(item.amount)}
                  </span>
                </div>
              ))}
              {/* Total */}
              <div className="flex items-center justify-between px-5 py-4 bg-gray-50">
                <span className="text-sm font-bold text-gray-900">Total</span>
                <span className="text-base font-black text-brand">
                  {moneyFormat(
                    invoiceItems.reduce((sum, item) => sum + item.amount, 0),
                  )}
                </span>
              </div>
            </div>
          ) : (
            <div className="px-5 py-8 text-center text-sm text-gray-400">
              No invoice items
            </div>
          )}
        </div>

        {/* Payments */}
        <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-gray-400" />
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
              Payments
            </h3>
          </div>

          {payments && payments.length > 0 ? (
            <div className="divide-y divide-gray-50">
              {payments.map((payment) => {
                const isPaid = payment.status?.toLowerCase() === "paid";
                return (
                  <div
                    key={payment._id}
                    className="flex items-center justify-between px-5 py-3.5"
                  >
                    <div className="flex items-center gap-3">
                      {isPaid ? (
                        <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {isPaid ? "Paid" : payment.status || "Pending"}
                        </p>
                        {payment.paidAt && (
                          <p className="text-xs text-gray-400">
                            {formatDate(payment.paidAt)}
                          </p>
                        )}
                      </div>
                    </div>
                    <span
                      className={`text-sm font-bold ${isPaid ? "text-green-600" : "text-gray-800"}`}
                    >
                      {moneyFormat(payment.amount)}
                    </span>
                  </div>
                );
              })}
              {/* Total paid */}
              <div className="flex items-center justify-between px-5 py-4 bg-gray-50">
                <span className="text-sm font-bold text-gray-900">
                  Total Paid
                </span>
                <span className="text-base font-black text-green-600">
                  {moneyFormat(
                    payments
                      .filter((p) => p.status?.toLowerCase() === "paid")
                      .reduce((sum, p) => sum + p.amount, 0),
                  )}
                </span>
              </div>
            </div>
          ) : (
            <div className="px-5 py-8 text-center text-sm text-gray-400">
              No payments recorded
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
