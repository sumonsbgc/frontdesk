"use client";

import { useState, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, MessageSquareText, Phone, ScanLine, X } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import type { SupportChannel } from "../addons";

type SupportTileProps = {
  channel: SupportChannel;
  phone: string;
  code?: string | null;
  className: string;
  children: ReactNode;
};

type ChannelCopy = {
  title: string;
  lead: string;
  action: string;
  scanTitle: string;
  scanHint: string;
  desktopLink: string;
};

const COPY: Record<SupportChannel, ChannelCopy> = {
  call: {
    title: "Call us",
    lead: "Our front desk team answers 24/7.",
    action: "Call",
    scanTitle: "Scan to call from your phone",
    scanHint: "Point your phone's camera at the code. Your dial pad opens with our number ready.",
    desktopLink: "Call from this computer",
  },
  text: {
    title: "Text us",
    lead: "Send us a message any time. We reply 24/7.",
    action: "Text",
    scanTitle: "Scan to text from your phone",
    scanHint: "Point your phone's camera at the code. Your messages app opens with a note about your booking.",
    desktopLink: "Text from this computer",
  },
};

export function displayPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const local = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  return local.length === 10 ? `(${local.slice(0, 3)}) ${local.slice(3, 6)}-${local.slice(6)}` : phone;
}

function textBody(code: string | null): string {
  return code ? `Hi, I need help with my reservation ${code}.` : "Hi, I need help with my reservation.";
}

function deviceLink(channel: SupportChannel, phone: string, code: string | null): string {
  return channel === "call" ? `tel:${phone}` : `sms:${phone}?&body=${encodeURIComponent(textBody(code))}`;
}

function scanPayload(channel: SupportChannel, phone: string, code: string | null): string {
  return channel === "call" ? `tel:${phone}` : `SMSTO:${phone}:${textBody(code)}`;
}

function useCopied(): [boolean, (text: string) => Promise<void>, () => void] {
  const [copied, setCopied] = useState(false);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return [copied, copy, () => setCopied(false)];
}

function ScanCard({ channel, phone, code }: { channel: SupportChannel; phone: string; code: string | null }) {
  const copy = COPY[channel];

  return (
    <div className="flex flex-col items-center gap-4 rounded-[22px] neu-well px-6 py-6 text-center">
      <div className="relative rounded-[18px] bg-white p-3.5 shadow-[0_1px_0_rgb(0_0_0/0.04),0_10px_24px_-12px_rgb(15_15_25/0.25)]">
        <span
          aria-hidden
          className="absolute -top-px -left-px size-5 rounded-tl-[18px] border-t-[3px] border-l-[3px] border-brand"
        />
        <span
          aria-hidden
          className="absolute -top-px -right-px size-5 rounded-tr-[18px] border-t-[3px] border-r-[3px] border-brand"
        />
        <span
          aria-hidden
          className="absolute -bottom-px -left-px size-5 rounded-bl-[18px] border-b-[3px] border-l-[3px] border-brand"
        />
        <span
          aria-hidden
          className="absolute -right-px -bottom-px size-5 rounded-br-[18px] border-r-[3px] border-b-[3px] border-brand"
        />
        <QRCodeSVG
          value={scanPayload(channel, phone, code)}
          size={176}
          level="M"
          marginSize={0}
          fgColor="#16161d"
          title={copy.scanTitle}
          role="img"
          aria-label={`${copy.scanTitle}: ${displayPhone(phone)}`}
        />
      </div>
      <div className="flex flex-col gap-1">
        <p className="flex items-center justify-center gap-1.5 text-[15px] font-bold text-ink">
          <ScanLine className="size-4 text-brand" aria-hidden />
          {copy.scanTitle}
        </p>
        <p className="max-w-[16rem] text-[13px] leading-snug text-console-label">{copy.scanHint}</p>
      </div>
    </div>
  );
}

export function SupportTile({ channel, phone, code = null, className, children }: SupportTileProps) {
  const [copied, copyText, resetCopied] = useCopied();
  const copy = COPY[channel];
  const Icon = channel === "call" ? Phone : MessageSquareText;
  const shown = displayPhone(phone);
  const link = deviceLink(channel, phone, code);

  return (
    <Dialog.Root onOpenChange={resetCopied}>
      <Dialog.Trigger className={className}>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[rgb(15_15_25/0.45)]" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-[420px] -translate-x-1/2 -translate-y-1/2 animate-rise overflow-y-auto rounded-[28px] key-surface p-5 shadow-2xl focus-visible:outline-none sm:p-6 pointer-fine:sm:max-w-[700px] pointer-fine:sm:pr-16">
          <Dialog.Close
            aria-label="Close"
            className="absolute top-4 right-4 z-10 flex size-9 items-center justify-center rounded-full text-console-label transition-colors hover:bg-white/60 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
          >
            <X className="size-[18px]" aria-hidden />
          </Dialog.Close>

          <div className="grid gap-5 pointer-fine:sm:grid-cols-[minmax(0,1fr)_auto] pointer-fine:sm:items-center pointer-fine:sm:gap-6">
            <div className="flex flex-col items-center gap-4 pt-3 text-center pointer-fine:sm:items-start pointer-fine:sm:pt-0 pointer-fine:sm:pl-2 pointer-fine:sm:text-left">
              <span className="flex size-14 items-center justify-center rounded-full neu-well text-brand">
                <Icon className="size-6" aria-hidden />
              </span>
              <div className="flex flex-col gap-1.5">
                <Dialog.Title className="text-2xl font-bold text-ink">{copy.title}</Dialog.Title>
                <Dialog.Description className="text-[15px] text-console-label">{copy.lead}</Dialog.Description>
              </div>

              <div className="flex flex-col gap-0.5">
                <p className="text-[12px] font-semibold tracking-[0.14em] text-console-label uppercase">Front desk</p>
                <p className="text-[26px] leading-tight font-bold text-ink tabular-nums">{shown}</p>
              </div>

              {code ? (
                <p className="rounded-full neu-well px-3.5 py-1.5 text-[13px] text-console-label">
                  Confirmation code <span className="font-mono font-semibold tracking-[0.06em] text-ink">{code}</span>
                </p>
              ) : null}

              <div className="flex w-full flex-col gap-2.5 pointer-fine:sm:hidden">
                <Button asChild size="lg" className="w-full">
                  <a href={link}>
                    <Icon aria-hidden />
                    {copy.action} {shown}
                  </a>
                </Button>
                <Button type="button" variant="secondary" size="lg" className="w-full" onClick={() => copyText(shown)}>
                  {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                  {copied ? "Copied" : "Copy number"}
                </Button>
              </div>

              <div className="hidden w-full flex-col gap-2 pointer-fine:sm:flex">
                <Button type="button" variant="secondary" size="md" className="w-full" onClick={() => copyText(shown)}>
                  {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                  {copied ? "Copied" : "Copy number"}
                </Button>
                <a
                  href={link}
                  className="self-center text-[13px] font-semibold text-console-label underline-offset-4 hover:text-brand hover:underline pointer-fine:sm:self-start"
                >
                  {copy.desktopLink}
                </a>
              </div>
            </div>

            <div className="hidden pointer-fine:sm:block">
              <ScanCard channel={channel} phone={phone} code={code} />
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {copied ? "Number copied" : ""}
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
