import type { Book } from "../types/book";

export function renderStars(rating: number): string {
  const stars = Math.max(0, Math.min(5, Math.round(Number(rating)) || 0));
  return "★".repeat(stars);
}

export function formatPrice(price: number): number {
  const value = Number(price);
  return Number.isFinite(value) ? Math.round(value) : price;
}

export function formatAvailableSpots(spots: number): string {
  const count = Number(spots);
  if (!Number.isFinite(count) || count <= 0) {
    return "Місць немає";
  }
  if (count === 1) {
    return "1 вільне місце";
  }
  if (count >= 2 && count <= 4) {
    return `${count} вільні місця`;
  }
  return `${count} вільних місць`;
}

export function isBookAvailable(book: Pick<Book, "availableSpots">): boolean {
  return Number(book.availableSpots) > 0;
}
