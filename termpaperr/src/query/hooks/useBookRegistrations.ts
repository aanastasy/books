import { useQuery } from "@tanstack/react-query";
import { fetchBookRegistrations } from "../../api/books";
import type { BookRegistrationParticipant } from "../../types/bookRegistration";
import { queryKeys } from "../keys";

export function useBookRegistrationsQuery(bookId: string | null) {
  const query = useQuery({
    queryKey: queryKeys.bookRegistrations(bookId ?? ""),
    queryFn: () => fetchBookRegistrations(bookId!),
    enabled: Boolean(bookId),
  });

  const errorMessage =
    query.error instanceof Error
      ? query.error.message
      : query.error
        ? "Не вдалося завантажити записи"
        : null;

  return {
    participants: (query.data ?? []) as BookRegistrationParticipant[],
    isLoading: query.isPending,
    error: errorMessage,
  };
}
