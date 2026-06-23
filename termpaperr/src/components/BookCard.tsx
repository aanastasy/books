import type { Book } from "../types/book";
import {
  formatAvailableSpots,
  formatPrice,
  isBookAvailable,
  renderStars,
} from "../utils/bookDisplay";

interface BookCardProps {
  book: Book;
  onClick?: (book: Book) => void;
  showAdminActions?: boolean;
  isDeleting?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onViewParticipants?: () => void;
}

function BookCard({
  book,
  onClick,
  showAdminActions = false,
  isDeleting = false,
  onEdit,
  onDelete,
  onViewParticipants,
}: BookCardProps) {
  const available = isBookAvailable(book);

  const handleCardClick = () => {
    onClick?.(book);
  };

  return (
    <div
      className={`book-card${available ? "" : " book-card--sold-out"}${
        showAdminActions ? " book-card--admin" : ""
      }`}
      onClick={onClick ? handleCardClick : undefined}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCardClick();
              }
            }
          : undefined
      }
    >
      {showAdminActions && (
        <div className="book-card__admin-actions">
          <button
            type="button"
            className="book-card__admin-btn"
            onClick={(e) => {
              e.stopPropagation();
              onViewParticipants?.();
            }}
            disabled={isDeleting}
          >
            Записи
          </button>
          <button
            type="button"
            className="book-card__admin-btn"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.();
            }}
            disabled={isDeleting}
          >
            Редагувати
          </button>
          <button
            type="button"
            className="book-card__admin-btn book-card__admin-btn--danger"
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.();
            }}
            disabled={isDeleting}
          >
            {isDeleting ? "…" : "Видалити"}
          </button>
        </div>
      )}

      <div className="book-card__cover">
        <img
          src={book.coverUrl}
          alt={book.title}
          className="book-image"
          loading="lazy"
        />
        {!available && <span className="book-badge">Місць немає</span>}
      </div>

      <div className="book-title">{book.title}</div>
      <div className="book-author">{book.author}</div>
      <div className="book-genre">Жанр: {book.genre}</div>
      <div className="book-rating" aria-label={`Рейтинг ${book.rating} з 5`}>
        {renderStars(book.rating)}
      </div>
      <div className="book-price">{formatPrice(book.price)} грн</div>
      <div className="book-spots">{formatAvailableSpots(book.availableSpots)}</div>
    </div>
  );
}

export default BookCard;
