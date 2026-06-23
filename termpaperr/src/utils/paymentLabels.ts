import type { PaymentMethod } from "../types/registration";

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  card: "Банківська картка",
  applePay: "Apple Pay",
  googlePay: "Google Pay",
};

export function formatPaymentMethod(method: string): string {
  return PAYMENT_LABELS[method as PaymentMethod] ?? method;
}
