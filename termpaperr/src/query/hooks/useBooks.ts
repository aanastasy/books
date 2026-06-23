import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createBook,
  deleteBook,
  fetchBooks,
  updateBook,
} from "../../api/books";
import type { BookPayload } from "../../types/book";
import { mapBookFromApi } from "../../utils/mapBook";
import { queryKeys } from "../keys";

async function loadBooks() {
  const data = await fetchBooks();
  return Array.isArray(data) ? data.map(mapBookFromApi) : [];
}

export function useBooksQuery() {
  const query = useQuery({
    queryKey: queryKeys.books(),
    queryFn: loadBooks,
  });

  const errorMessage =
    query.error instanceof Error
      ? query.error.message
      : query.error
        ? "Не вдалося завантажити книги"
        : null;

  return {
    books: query.data ?? [],
    isLoading: query.isPending,
    error: errorMessage,
  };
}

function invalidateBooks(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.invalidateQueries({ queryKey: queryKeys.books() });
}

export function useCreateBookMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BookPayload) =>
      createBook(payload).then(mapBookFromApi),
    onSuccess: () => invalidateBooks(queryClient),
  });
}

export function useUpdateBookMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      bookId,
      payload,
    }: {
      bookId: string;
      payload: BookPayload;
    }) => updateBook(bookId, payload).then(mapBookFromApi),
    onSuccess: () => invalidateBooks(queryClient),
  });
}

export function useDeleteBookMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookId: string) => deleteBook(bookId),
    onSuccess: () => invalidateBooks(queryClient),
  });
}
