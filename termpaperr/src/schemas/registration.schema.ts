import { z } from "zod";

export const paymentMethodSchema = z.enum(["card", "applePay", "googlePay"]);

export const registrationFormSchema = z.object({
  paymentMethod: paymentMethodSchema,
});

export type RegistrationFormSchema = z.infer<typeof registrationFormSchema>;
