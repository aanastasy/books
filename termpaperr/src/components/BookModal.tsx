import type { Book } from "../types/book";
import {
  formatAvailableSpots,
  formatPrice,
  isBookAvailable,
  renderStars,
} from "../utils/bookDisplay";

interface BookModalProps {
  book: Book;
  onClose: () => void;
  onJoin: (book: Book) => void;
}

function BookModal({ book, onClose, onJoin }: BookModalProps) {
  const available = isBookAvailable(book);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose}>
          ✖
        </button>

        <img
          src={book.coverUrl}
          alt={book.title}
          className="modal-image"
        />

        <h2>{book.title}</h2>

        <p>
          <strong>Автор:</strong> {book.author}
        </p>
        <p>
          <strong>Жанр:</strong> {book.genre}
        </p>
        <p>
          <strong>Рейтинг:</strong> {renderStars(book.rating)} ({book.rating}/5)
        </p>
        <p>
          <strong>Вільні місця:</strong> {formatAvailableSpots(book.availableSpots)}
        </p>
        <p>
          <strong>Ціна клубу:</strong> {formatPrice(book.price)} грн
        </p>

        {book.description && (
          <p className="book-description">{book.description}</p>
        )}

        <button
          type="button"
          className="join-button"
          disabled={!available}
          onClick={() => onJoin(book)}
        >
          {available ? "Записатися на клуб" : "Запис недоступний"}
        </button>
      </div>
    </div>
  );
}

export default BookModal;
