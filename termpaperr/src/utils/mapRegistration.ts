import type { Registration, RegistrationApi } from "../types/registration";
import { mapBookFromApi } from "./mapBook";

export function mapRegistrationFromApi(registration: RegistrationApi): Registration {
  return {
    id: registration.id,
    bookId: registration.bookId,
    paymentMethod: registration.paymentMethod,
    status: registration.status,
    createdAt: registration.createdAt,
    book: registration.book ? mapBookFromApi(registration.book) : null,
  };
}
