import type { Book, BookApi } from "../types/book";

export function mapBookFromApi(book: BookApi): Book {
  const rating = Math.round(Number(book.rating));
  const price = Number(book.price);

  return {
    id: book.id,
    title: book.title,
    author: book.author,
    genre: book.genre,
    rating: Number.isFinite(rating) ? rating : 0,
    coverUrl: book.coverUrl,
    description: book.description ?? "",
    price: Number.isFinite(price) ? price : Number(book.price) || 0,
    availableSpots: book.availableSpots,
    createdAt: book.createdAt,
  };
}
