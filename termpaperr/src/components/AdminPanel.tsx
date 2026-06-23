import { useState } from "react";
import type { Book } from "../types/book";
import type { BookFormMode } from "../types/app";
import { useDeleteBookMutation } from "../query/hooks/useBooks";
import BookCard from "./BookCard";
import BookFormModal from "./BookFormModal";
import BookParticipantsModal from "./BookParticipantsModal";

interface AdminPanelProps {
  books: Book[];
  loading: boolean;
  error: string | null;
}

function AdminPanel({ books, loading, error }: AdminPanelProps) {
  const deleteBookMutation = useDeleteBookMutation();
  const [formMode, setFormMode] = useState<BookFormMode | null>(null);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [participantsBook, setParticipantsBook] = useState<Book | null>(null);
  const [actionError, setActionError] = useState("");

  const openCreate = () => {
    setActionError("");
    setEditingBook(null);
    setFormMode("create");
  };

  const openEdit = (book: Book) => {
    setActionError("");
    setEditingBook(book);
    setFormMode("edit");
  };

  const closeForm = () => {
    setFormMode(null);
    setEditingBook(null);
  };

  const handleDelete = async (book: Book) => {
    const confirmed = window.confirm(
      `Видалити «${book.title}»? Цю дію не можна скасувати.`,
    );
    if (!confirmed) return;

    setActionError("");

    try {
      await deleteBookMutation.mutateAsync(book.id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Не вдалося видалити книгу",
      );
    }
  };

  const deletingId = deleteBookMutation.isPending
    ? deleteBookMutation.variables
    : null;

  return (
    <section className="admin-panel">
      <div className="admin-panel__header">
        <button type="button" className="auth-button" onClick={openCreate}>
          + Додати книгу
        </button>
      </div>

      {actionError && <p className="status-message error-text">{actionError}</p>}
      {error && !loading && (
        <p className="status-message error-text">{error}</p>
      )}
      {loading && <p className="status-message">Завантаження…</p>}

      {!loading && books.length === 0 && (
        <p className="status-message">Книг ще немає. Додайте першу.</p>
      )}

      <div className="books-grid">
        {books.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            showAdminActions
            isDeleting={deletingId === book.id}
            onViewParticipants={() => setParticipantsBook(book)}
            onEdit={() => openEdit(book)}
            onDelete={() => handleDelete(book)}
          />
        ))}
      </div>

      {formMode && (
        <BookFormModal
          mode={formMode}
          book={editingBook}
          onClose={closeForm}
        />
      )}

      {participantsBook && (
        <BookParticipantsModal
          book={participantsBook}
          onClose={() => setParticipantsBook(null)}
        />
      )}
    </section>
  );
}

export default AdminPanel;
