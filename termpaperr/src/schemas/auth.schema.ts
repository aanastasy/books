import { z } from "zod";

const displayNameSchema = z
  .string()
  .trim()
  .min(1, "Вкажіть ім'я")
  .max(255, "Ім'я занадто довге")
  .regex(/^[\p{L}\p{M}\s'.-]+$/u, {
    message:
      "Ім'я може містити лише літери, пробіли, апостроф, крапку або дефіс",
  });

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Вкажіть email")
    .email("Некоректний email")
    .max(255, "Email занадто довгий"),
  password: z
    .string()
    .min(8, "Пароль має містити щонайменше 8 символів")
    .max(128, "Пароль занадто довгий"),
});

export const registerSchema = loginSchema.extend({
  name: displayNameSchema,
});

export type LoginFormSchema = z.infer<typeof loginSchema>;
export type RegisterFormSchema = z.infer<typeof registerSchema>;

export type AuthFormSchema = {
  name: string;
  email: string;
  password: string;
};

export const resendEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Введіть email для повторного листа")
    .email("Некоректний email"),
});
