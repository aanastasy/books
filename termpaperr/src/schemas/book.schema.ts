import { z } from "zod";
import type { BookPayload } from "../types/book";

function requiredNumericString(
  invalidMessage: string,
  pipe: z.ZodNumber,
) {
  return z
    .string()
    .min(1, "Обов'язкове поле")
    .refine((value) => !Number.isNaN(Number(value)), invalidMessage)
    .transform((value) => Number(value))
    .pipe(pipe);
}

export const bookFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Вкажіть назву")
    .max(255, "Назва занадто довга"),
  author: z
    .string()
    .trim()
    .min(1, "Вкажіть автора")
    .max(255, "Ім'я автора занадто довге"),
  genre: z
    .string()
    .trim()
    .min(1, "Вкажіть жанр")
    .max(100, "Жанр занадто довгий"),
  rating: requiredNumericString(
    "Рейтинг має бути числом",
    z
      .number()
      .int("Рейтинг має бути цілим числом")
      .min(0, "Мінімальний рейтинг — 0")
      .max(5, "Максимальний рейтинг — 5"),
  ),
  coverUrl: z
    .string()
    .trim()
    .min(1, "Завантажте обкладинку або вкажіть URL")
    .url("Некоректний URL")
    .max(2048, "URL занадто довгий"),
  description: z.string().trim().min(1, "Вкажіть опис"),
  price: requiredNumericString(
    "Ціна має бути числом",
    z.number().min(0, "Ціна не може бути від'ємною"),
  ),
  availableSpots: requiredNumericString(
    "Кількість місць має бути числом",
    z
      .number()
      .int("Кількість місць має бути цілим числом")
      .min(0, "Кількість місць не може бути від'ємною"),
  ),
});

export type BookFormSchema = z.infer<typeof bookFormSchema>;
export type BookFormInput = z.input<typeof bookFormSchema>;

export function bookFormSchemaToPayload(data: BookFormSchema): BookPayload {
  return {
    title: data.title,
    author: data.author,
    genre: data.genre,
    rating: data.rating,
    coverUrl: data.coverUrl,
    description: data.description,
    price: data.price,
    availableSpots: data.availableSpots,
  };
}
