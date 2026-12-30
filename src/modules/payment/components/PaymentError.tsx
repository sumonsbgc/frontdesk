export function PaymentError({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <p role="alert" className="rounded-xl neu-well px-3 py-2.5 text-[13px] text-brand-deep">
      {message}
    </p>
  );
}
