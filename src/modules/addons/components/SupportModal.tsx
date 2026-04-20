"use client";

import { Phone, MessageCircle, X } from "lucide-react";
import { useModal } from "@/lib/modal/ModalProvider";

const SUPPORT_PHONE = "(480) 331-3630";
const SUPPORT_PHONE_RAW = "4803313630";

interface Props {
  type: "call" | "text";
}

export const SupportModal = ({ type }: Props) => {
  const { closeModal } = useModal();
  const isCall = type === "call";

  return (
    <div className="flex flex-col items-center text-center space-y-5 px-2 py-2">
      {/* Icon */}
      <div
        className={`w-16 h-16 rounded-full flex items-center justify-center ${
          isCall ? "bg-green-100" : "bg-blue-100"
        }`}
      >
        {isCall ? (
          <Phone className="w-8 h-8 text-green-600" />
        ) : (
          <MessageCircle className="w-8 h-8 text-blue-600" />
        )}
      </div>

      {/* Title */}
      <div>
        <h3 className="text-2xl font-bold text-gray-900">
          {isCall ? "Call Us" : "Text Us"}
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          Need help? Our support team is available 24/7
        </p>
      </div>

      {/* Phone number display */}
      <div className="rounded-xl bg-gray-50 border border-gray-100 px-6 py-4 w-full">
        <p className="text-lg font-bold text-gray-900 tracking-wide">
          {SUPPORT_PHONE}
        </p>
      </div>

      {/* Action button */}
      <a
        href={isCall ? `tel:${SUPPORT_PHONE_RAW}` : `sms:${SUPPORT_PHONE_RAW}`}
        className="w-full btn-brand flex items-center justify-center gap-2"
        onClick={() => closeModal()}
      >
        {isCall ? (
          <>
            <Phone className="w-4 h-4" />
            <span>Call {SUPPORT_PHONE}</span>
          </>
        ) : (
          <>
            <MessageCircle className="w-4 h-4" />
            <span>Text {SUPPORT_PHONE}</span>
          </>
        )}
      </a>

      <button
        type="button"
        onClick={closeModal}
        className="text-sm text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-1"
      >
        <X className="w-3 h-3" />
        Close
      </button>
    </div>
  );
};
