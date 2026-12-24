import { Mail, MessageSquare, Phone, HelpCircle } from "lucide-react";
import { NeuCard, NeuPageHeader } from "@/components/ui/neumorphic";

type Item = {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href: string;
};

const ITEMS: Item[] = [
  { icon: Phone, label: "Call us", value: "+1 (555) 010-1234", href: "tel:+15550101234" },
  { icon: MessageSquare, label: "Text support", value: "+1 (555) 010-5678", href: "sms:+15550105678" },
  { icon: Mail, label: "Email", value: "support@metrofrontdesk.com", href: "mailto:support@metrofrontdesk.com" },
];

const FAQ = [
  {
    q: "How do I check in?",
    a: "Open your reservation and follow the check-in steps. You'll verify ID, sign the agreement, and pick a deposit option.",
  },
  {
    q: "Where do I find my door code?",
    a: "Tap Unlock Door from your reservation to unlock remotely, or check the Door Code tile for your PIN.",
  },
  {
    q: "Can I extend my stay?",
    a: "Yes — open Manage Reservation and tap Extended Stay to pick new dates.",
  },
];

export const HelpCenterSection = () => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
    <NeuPageHeader
      title="Help Center"
      subtitle="We're here 24/7. Reach out or read the quick answers below."
    />

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      {ITEMS.map(({ icon: Icon, label, value, href }) => (
        <a key={label} href={href}>
          <NeuCard className="h-full hover:scale-[1.01] transition-transform">
            <div className="w-12 h-12 rounded-2xl bg-brand/10 text-brand flex items-center justify-center mb-3">
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-xs uppercase tracking-wide text-gray-400">
              {label}
            </p>
            <p className="text-sm font-semibold mt-1 break-all">{value}</p>
          </NeuCard>
        </a>
      ))}
    </div>

    <div className="space-y-4">
      {FAQ.map((item) => (
        <NeuCard key={item.q}>
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/50 text-brand flex items-center justify-center shrink-0 mt-0.5">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-sm">{item.q}</p>
              <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                {item.a}
              </p>
            </div>
          </div>
        </NeuCard>
      ))}
    </div>
  </div>
);
