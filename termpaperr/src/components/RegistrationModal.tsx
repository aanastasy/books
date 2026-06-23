import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "../context/AuthContext";
import { useCreateRegistrationMutation } from "../query/hooks/useRegistrations";
import {
  registrationFormSchema,
  type RegistrationFormSchema,
} from "../schemas/registration.schema";
import { isApiError } from "../types/api";
import type { Book } from "../types/book";
import { formatPaymentMethod } from "../utils/paymentLabels";

interface RegistrationModalProps {
  book: Book;
  onClose: () => void;
  onNeedAuth?: () => void;
  onRegistered?: () => void;
}

function RegistrationModal({
  book,
  onClose,
  onNeedAuth,
  onRegistered,
}: RegistrationModalProps) {
  const { isAuthenticated } = useAuth();
  const createRegistration = useCreateRegistrationMutation();
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState(false);
  const [confirmedPaymentMethod, setConfirmedPaymentMethod] =
    useState<RegistrationFormSchema["paymentMethod"]>("card");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormSchema>({
    resolver: zodResolver(registrationFormSchema),
    defaultValues: { paymentMethod: "card" },
  });

  const onSubmit = handleSubmit(async (data) => {
    setApiError("");

    if (!isAuthenticated) {
      setApiError("Увійдіть у акаунт, щоб записатися на клуб");
      onNeedAuth?.();
      return;
    }

    try {
      await createRegistration.mutateAsync({
        bookId: book.id,
        paymentMethod: data.paymentMethod,
      });

      setConfirmedPaymentMethod(data.paymentMethod);
      setSuccess(true);
      onRegistered?.();
    } catch (err) {
      if (isApiError(err) && err.status === 401) {
        setApiError("Сесія закінчилась. Увійдіть знову.");
        onNeedAuth?.();
        return;
      }
      setApiError(
        err instanceof Error ? err.message : "Не вдалося записатися на клуб",
      );
    }
  });

  const submitting = isSubmitting || createRegistration.isPending;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose}>
          ✖
        </button>

        <h2>Запис на книжковий клуб</h2>
        <p>
          <strong>{book.title}</strong>
        </p>
        <p>
          <strong>Ціна:</strong> {book.price} грн
        </p>

        {success ? (
          <div className="registration-success">
            <p className="info-text">
              Ви успішно записалися на клуб «{book.title}».
            </p>
            <p>Оплата: {formatPaymentMethod(confirmedPaymentMethod)}</p>
            <button type="button" className="join-button" onClick={onClose}>
              Закрити
            </button>
          </div>
        ) : (
          <form className="registration-form" onSubmit={onSubmit} noValidate>
            <label className="form-label" htmlFor="payment-method">
              Спосіб оплати
            </label>
            <select
              id="payment-method"
              {...register("paymentMethod")}
              disabled={submitting}
            >
              <option value="card">Банківська картка</option>
              <option value="applePay">Apple Pay</option>
              <option value="googlePay">Google Pay</option>
            </select>
            {errors.paymentMethod && (
              <span className="error-text">{errors.paymentMethod.message}</span>
            )}

            {apiError && <span className="error-text">{apiError}</span>}

            <button
              type="submit"
              className="join-button"
              disabled={submitting}
            >
              {submitting ? "Зачекайте…" : "Підтвердити запис"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default RegistrationModal;
