import { Button } from "@/components/frontdesk/Button";
import { PaymentError } from "./PaymentError";

type CardFormProblemProps = { message: string; onRetry: () => void };

export function CardFormProblem({ message, onRetry }: CardFormProblemProps) {
  return (
    <div className="flex flex-col gap-4">
      <PaymentError message={message} />
      <Button size="lg" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
