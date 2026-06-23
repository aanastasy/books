import type { Book, BookApi } from "./book";

export type RegistrationStatus = "active" | "cancelled";

export type PaymentMethod = "card" | "applePay" | "googlePay";

export interface RegistrationApi {
  id: string;
  bookId: string;
  paymentMethod: string;
  status: RegistrationStatus;
  createdAt: string;
  book?: BookApi | null;
}

export interface Registration {
  id: string;
  bookId: string;
  paymentMethod: string;
  status: RegistrationStatus;
  createdAt: string;
  book: Book | null;
}
