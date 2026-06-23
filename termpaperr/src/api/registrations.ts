import type { RegistrationApi } from "../types/registration";
import { apiRequest } from "./client";

export function createRegistration(
  bookId: string,
  paymentMethod: string,
): Promise<RegistrationApi> {
  return apiRequest<RegistrationApi>("/registrations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookId, paymentMethod }),
  });
}

export function fetchMyRegistrations(): Promise<RegistrationApi[]> {
  return apiRequest<RegistrationApi[]>("/registrations/my");
}

export function cancelRegistration(registrationId: string): Promise<void> {
  return apiRequest<void>(`/registrations/${registrationId}`, {
    method: "DELETE",
  });
}
