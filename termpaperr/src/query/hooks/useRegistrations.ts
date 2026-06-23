import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelRegistration,
  createRegistration,
  fetchMyRegistrations,
} from "../../api/registrations";
import { isApiError } from "../../types/api";
import { mapRegistrationFromApi } from "../../utils/mapRegistration";
import { queryKeys } from "../keys";

async function loadMyRegistrations() {
  const data = await fetchMyRegistrations();
  return Array.isArray(data) ? data.map(mapRegistrationFromApi) : [];
}

export function useMyRegistrationsQuery(enabled: boolean) {
  const query = useQuery({
    queryKey: queryKeys.myRegistrations(),
    queryFn: loadMyRegistrations,
    enabled,
  });

  const isUnauthorized =
    query.error != null && isApiError(query.error) && query.error.status === 401;

  const errorMessage =
    query.error instanceof Error
      ? query.error.message
      : query.error
        ? "Не вдалося завантажити записи"
        : null;

  return {
    registrations: query.data ?? [],
    isLoading: query.isPending,
    error: isUnauthorized ? "Увійдіть, щоб переглянути свої записи" : errorMessage,
    isUnauthorized,
    refetch: query.refetch,
  };
}

function invalidateBooksAndRegistrations(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.books() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.myRegistrations() }),
  ]);
}

export function useCreateRegistrationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      bookId,
      paymentMethod,
    }: {
      bookId: string;
      paymentMethod: string;
    }) => createRegistration(bookId, paymentMethod),
    onSuccess: () => invalidateBooksAndRegistrations(queryClient),
  });
}

export function useCancelRegistrationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (registrationId: string) => cancelRegistration(registrationId),
    onSuccess: () => invalidateBooksAndRegistrations(queryClient),
  });
}
