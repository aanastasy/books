import { useEffect, useMemo, useState } from "react";
import BookCard from "../components/BookCard";
import BookFormModal from "../components/BookFormModal";
import BookModal from "../components/BookModal";
import Filters from "../components/Filters";
import RegistrationModal from "../components/RegistrationModal";
import { useAuth } from "../context/AuthContext";
import { useAuthUi } from "../context/AuthUiContext";
import {
  useBooksQuery,
  useDeleteBookMutation,
} from "../query/hooks/useBooks";
import type { BookFormMode } from "../types/app";
import type { Book } from "../types/book";

interface BookFormState {
  mode: BookFormMode;
  book: Book;
}

export default function CatalogPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { books, isLoading, error } = useBooksQuery();
  const deleteBookMutation = useDeleteBookMutation();
  const {
    pendingRegistrationBook,
    openLogin,
    setPendingRegistrationBook,
    clearPendingRegistrationBook,
  } = useAuthUi();

  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("all");
  const [rating, setRating] = useState("all");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [registrationBook, setRegistrationBook] = useState<Book | null>(null);
  const [bookForm, setBookForm] = useState<BookFormState | null>(null);
  const [catalogActionError, setCatalogActionError] = useState("");

  useEffect(() => {
    if (isAuthenticated && pendingRegistrationBook) {
      setRegistrationBook(pendingRegistrationBook);
      clearPendingRegistrationBook();
    }
  }, [
    isAuthenticated,
    pendingRegistrationBook,
    clearPendingRegistrationBook,
  ]);

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesSearch = book.title
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesGenre = genre === "all" || book.genre === genre;
      const matchesRating = rating === "all" || book.rating === Number(rating);
      return matchesSearch && matchesGenre && matchesRating;
    });
  }, [books, search, genre, rating]);

  const handleJoin = (book: Book) => {
    setSelectedBook(null);
    if (!isAuthenticated) {
      setPendingRegistrationBook(book);
      openLogin();
      return;
    }
    setRegistrationBook(book);
  };

  const handleDeleteBook = async (book: Book) => {
    if (
      !window.confirm(`Видалити «${book.title}»? Цю дію не можна скасувати.`)
    ) {
      return;
    }
    setCatalogActionError("");
    try {
      await deleteBookMutation.mutateAsync(book.id);
      setSelectedBook((cur) => (cur?.id === book.id ? null : cur));
      setRegistrationBook((cur) => (cur?.id === book.id ? null : cur));
    } catch (err) {
      setCatalogActionError(
        err instanceof Error ? err.message : "Не вдалося видалити книгу",
      );
    }
  };

  const deletingBookId = deleteBookMutation.isPending
    ? deleteBookMutation.variables
    : null;

  return (
    <>
      <Filters
        search={search}
        setSearch={setSearch}
        genre={genre}
        setGenre={setGenre}
        rating={rating}
        setRating={setRating}
        books={books}
      />
      {catalogActionError && (
        <p className="status-message error-text">{catalogActionError}</p>
      )}
      {isLoading && <p className="status-message">Завантаження книг…</p>}
      {error && !isLoading && (
        <p className="status-message error-text">{error}</p>
      )}
      {!isLoading && !error && filteredBooks.length === 0 && (
        <p className="status-message">Книг не знайдено</p>
      )}
      <div className="books-grid">
        {filteredBooks.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            onClick={setSelectedBook}
            showAdminActions={isAdmin}
            isDeleting={deletingBookId === book.id}
            onEdit={() => setBookForm({ mode: "edit", book })}
            onDelete={() => handleDeleteBook(book)}
          />
        ))}
      </div>

      {selectedBook && (
        <BookModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
          onJoin={handleJoin}
        />
      )}
      {registrationBook && (
        <RegistrationModal
          book={registrationBook}
          onClose={() => setRegistrationBook(null)}
          onNeedAuth={() => {
            setPendingRegistrationBook(registrationBook);
            setRegistrationBook(null);
            openLogin();
          }}
        />
      )}
      {bookForm && (
        <BookFormModal
          mode={bookForm.mode}
          book={bookForm.book}
          onClose={() => setBookForm(null)}
        />
      )}
    </>
  );
}
