import type { BookRegistrationParticipantApi } from "../types/bookRegistration";
import type { BookApi, BookFilters, BookPayload } from "../types/book";
import { apiRequest } from "./client";

function buildQuery(params: Record<string, string | undefined>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export async function fetchBooks(filters: BookFilters = {}): Promise<BookApi[]> {
  const query = buildQuery({
    search: filters.search,
    genre: filters.genre && filters.genre !== "all" ? filters.genre : undefined,
    rating:
      filters.rating && filters.rating !== "all" ? filters.rating : undefined,
  });
  return apiRequest<BookApi[]>(`/books${query}`);
}

export function fetchBookById(bookId: string): Promise<BookApi> {
  return apiRequest<BookApi>(`/books/${bookId}`);
}

export function fetchBookRegistrations(
  bookId: string,
): Promise<BookRegistrationParticipantApi[]> {
  return apiRequest<BookRegistrationParticipantApi[]>(
    `/books/${bookId}/registrations`,
  );
}

export function createBook(payload: BookPayload): Promise<BookApi> {
  return apiRequest<BookApi>("/books", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateBook(bookId: string, payload: BookPayload): Promise<BookApi> {
  return apiRequest<BookApi>(`/books/${bookId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function deleteBook(bookId: string): Promise<void> {
  return apiRequest<void>(`/books/${bookId}`, {
    method: "DELETE",
  });
}
