import { CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type FormNoticeProps = {
  tone: "error" | "info";
  children: React.ReactNode;
  className?: string;
};

export function FormNotice({ tone, children, className }: FormNoticeProps) {
  const Icon = tone === "error" ? CircleAlert : CircleCheck;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-2xl px-4 py-3 text-[13.5px] leading-snug",
        tone === "error" ? "bg-blush text-brand-deep" : "bg-done-soft text-done",
        className,
      )}
    >
      <Icon className="mt-px size-4 shrink-0" aria-hidden />
      <p>{children}</p>
    </div>
  );
}
