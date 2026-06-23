import type { Book } from "../types/book";

export type BookFormValues = {
  title: string;
  author: string;
  genre: string;
  rating: string;
  coverUrl: string;
  description: string;
  price: string;
  availableSpots: string;
};

export const EMPTY_BOOK_FORM: BookFormValues = {
  title: "",
  author: "",
  genre: "",
  rating: "4",
  coverUrl: "",
  description: "",
  price: "",
  availableSpots: "10",
};

export function bookToFormValues(book: Book | null | undefined): BookFormValues {
  if (!book) return { ...EMPTY_BOOK_FORM };

  return {
    title: book.title ?? "",
    author: book.author ?? "",
    genre: book.genre ?? "",
    rating: String(book.rating ?? 0),
    coverUrl: book.coverUrl ?? "",
    description: book.description ?? "",
    price: String(book.price ?? ""),
    availableSpots: String(book.availableSpots ?? 0),
  };
}
