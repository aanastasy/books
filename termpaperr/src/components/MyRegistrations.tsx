import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  useCancelRegistrationMutation,
  useMyRegistrationsQuery,
} from "../query/hooks/useRegistrations";
import { isApiError } from "../types/api";
import type { Registration } from "../types/registration";
import { formatPaymentMethod } from "../utils/paymentLabels";
import { formatPrice } from "../utils/bookDisplay";

function formatRegistrationDate(isoDate: string): string {
  if (!isoDate) return "";
  return new Date(isoDate).toLocaleString("uk-UA", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

interface MyRegistrationsProps {
  onNeedAuth?: () => void;
}

function MyRegistrations({ onNeedAuth }: MyRegistrationsProps) {
  const { isAuthenticated } = useAuth();
  const { registrations, isLoading, error, isUnauthorized } =
    useMyRegistrationsQuery(isAuthenticated);
  const cancelMutation = useCancelRegistrationMutation();
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (isUnauthorized) {
      onNeedAuth?.();
    }
  }, [isUnauthorized, onNeedAuth]);

  const handleCancel = async (registration: Registration) => {
    const bookTitle = registration.book?.title ?? "цю книгу";
    const confirmed = window.confirm(
      `Скасувати запис на «${bookTitle}»?`,
    );
    if (!confirmed) return;

    setActionError(null);

    try {
      await cancelMutation.mutateAsync(registration.id);
    } catch (err) {
      if (isApiError(err) && err.status === 401) {
        setActionError("Сесія закінчилась. Увійдіть знову.");
        onNeedAuth?.();
      } else {
        setActionError(
          err instanceof Error ? err.message : "Не вдалося скасувати запис",
        );
      }
    }
  };

  const displayError = actionError ?? error;
  const cancellingId = cancelMutation.isPending
    ? cancelMutation.variables
    : null;

  if (!isAuthenticated) {
    return (
      <section className="my-registrations">
        <h2>Мої записи</h2>
        <p className="status-message">
          Увійдіть у акаунт, щоб переглянути записи на книжкові клуби.
        </p>
        <button type="button" className="auth-button" onClick={onNeedAuth}>
          Увійти
        </button>
      </section>
    );
  }

  return (
    <section className="my-registrations">
      <h2>Мої записи</h2>

      {isLoading && <p className="status-message">Завантаження…</p>}

      {displayError && !isLoading && (
        <p className="status-message error-text">{displayError}</p>
      )}

      {!isLoading && !displayError && registrations.length === 0 && (
        <p className="status-message">У вас поки немає активних записів.</p>
      )}

      <ul className="registrations-list">
        {registrations.map((registration) => {
          const book = registration.book;
          const isCancelling = cancellingId === registration.id;

          return (
            <li key={registration.id} className="registration-card">
              {book?.coverUrl && (
                <img
                  src={book.coverUrl}
                  alt={book.title}
                  className="registration-card__cover"
                />
              )}

              <div className="registration-card__body">
                <h3 className="registration-card__title">
                  {book?.title ?? "Книга"}
                </h3>
                {book?.author && (
                  <p className="registration-card__author">{book.author}</p>
                )}
                {book?.genre && (
                  <p className="registration-card__meta">Жанр: {book.genre}</p>
                )}
                {book?.price != null && (
                  <p className="registration-card__meta">
                    Ціна клубу: {formatPrice(book.price)} грн
                  </p>
                )}
                <p className="registration-card__meta">
                  Оплата: {formatPaymentMethod(registration.paymentMethod)}
                </p>
                <p className="registration-card__date">
                  Записано: {formatRegistrationDate(registration.createdAt)}
                </p>

                <button
                  type="button"
                  className="auth-button auth-button--secondary registration-card__cancel"
                  onClick={() => handleCancel(registration)}
                  disabled={isCancelling}
                >
                  {isCancelling ? "Скасування…" : "Скасувати запис"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default MyRegistrations;
