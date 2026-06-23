import { useBookRegistrationsQuery } from "../query/hooks/useBookRegistrations";
import type { Book } from "../types/book";
import { formatPaymentMethod } from "../utils/paymentLabels";

interface BookParticipantsModalProps {
  book: Book;
  onClose: () => void;
}

function formatRegisteredAt(isoDate: string): string {
  if (!isoDate) return "";
  return new Date(isoDate).toLocaleString("uk-UA", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function BookParticipantsModal({ book, onClose }: BookParticipantsModalProps) {
  const { participants, isLoading, error } = useBookRegistrationsQuery(book.id);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content book-participants-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose}>
          ✖
        </button>

        <h2>Записи на клуб</h2>
        <p className="book-participants-modal__subtitle">
          <strong>{book.title}</strong>
          {book.author ? ` · ${book.author}` : ""}
        </p>

        {isLoading && <p className="status-message">Завантаження…</p>}

        {error && !isLoading && (
          <p className="status-message error-text">{error}</p>
        )}

        {!isLoading && !error && participants.length === 0 && (
          <p className="status-message">Поки ніхто не записався на цей клуб.</p>
        )}

        {!isLoading && !error && participants.length > 0 && (
          <ul className="book-participants-list">
            {participants.map((entry) => (
              <li key={entry.id} className="book-participants-list__item">
                <div className="book-participants-list__name">
                  {entry.user.name || "Без імені"}
                </div>
                <div className="book-participants-list__email">
                  {entry.user.email}
                </div>
                <div className="book-participants-list__meta">
                  Оплата: {formatPaymentMethod(entry.paymentMethod)}
                </div>
                <div className="book-participants-list__meta">
                  Записано: {formatRegisteredAt(entry.createdAt)}
                </div>
              </li>
            ))}
          </ul>
        )}

        <button type="button" className="join-button" onClick={onClose}>
          Закрити
        </button>
      </div>
    </div>
  );
}

export default BookParticipantsModal;
