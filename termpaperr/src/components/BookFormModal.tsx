import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useCreateBookMutation,
  useUpdateBookMutation,
} from "../query/hooks/useBooks";
import { useUploadCoverMutation } from "../query/hooks/useUploadCover";
import {
  bookFormSchema,
  bookFormSchemaToPayload,
  type BookFormInput,
  type BookFormSchema,
} from "../schemas/book.schema";
import type { Book } from "../types/book";
import type { BookFormMode } from "../types/app";
import { bookToFormValues, EMPTY_BOOK_FORM } from "../utils/bookForm";
import { toCoverImageSrc } from "../utils/coverImageSrc";

const MAX_COVER_BYTES = 5 * 1024 * 1024;
const ALLOWED_COVER_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

interface BookFormModalProps {
  mode: BookFormMode;
  book: Book | null;
  onClose: () => void;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="error-text">{message}</span>;
}

function BookFormModal({ mode, book, onClose }: BookFormModalProps) {
  const isEdit = mode === "edit";
  const createMutation = useCreateBookMutation();
  const updateMutation = useUpdateBookMutation();
  const uploadCoverMutation = useUploadCoverMutation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [apiError, setApiError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BookFormInput, unknown, BookFormSchema>({
    resolver: zodResolver(bookFormSchema),
    defaultValues: isEdit && book ? bookToFormValues(book) : { ...EMPTY_BOOK_FORM },
  });

  const coverUrl = watch("coverUrl");
  const title = watch("title");

  const clearPreviewBlob = useCallback(() => {
    setPreviewBlobUrl((current) => {
      if (current) {
        URL.revokeObjectURL(current);
      }
      return null;
    });
  }, []);

  useEffect(() => {
    reset(isEdit && book ? bookToFormValues(book) : { ...EMPTY_BOOK_FORM });
    setApiError("");
    setUploadError("");
    clearPreviewBlob();
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [book, isEdit, reset, clearPreviewBlob]);

  useEffect(() => () => clearPreviewBlob(), [clearPreviewBlob]);

  const previewSrc = previewBlobUrl ?? (coverUrl ? toCoverImageSrc(coverUrl) : "");
  const isUploading = uploadCoverMutation.isPending;

  const handleCoverFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    setUploadError("");

    if (!file) {
      return;
    }

    if (!ALLOWED_COVER_TYPES.has(file.type)) {
      setUploadError("Дозволені формати: JPEG, PNG або WebP");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_COVER_BYTES) {
      setUploadError("Файл занадто великий (максимум 5 МБ)");
      event.target.value = "";
      return;
    }

    clearPreviewBlob();
    setPreviewBlobUrl(URL.createObjectURL(file));

    try {
      const { coverUrl: uploadedUrl } = await uploadCoverMutation.mutateAsync(file);
      setValue("coverUrl", uploadedUrl, { shouldValidate: true });
      clearPreviewBlob();
    } catch (err) {
      clearPreviewBlob();
      setUploadError(
        err instanceof Error ? err.message : "Не вдалося завантажити обкладинку",
      );
    } finally {
      event.target.value = "";
    }
  };

  const saving = createMutation.isPending || updateMutation.isPending;

  const onSubmit = handleSubmit(async (data) => {
    setApiError("");
    try {
      const payload = bookFormSchemaToPayload(data);
      if (isEdit && book) {
        await updateMutation.mutateAsync({ bookId: book.id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onClose();
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Не вдалося зберегти книгу",
      );
    }
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content book-form-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose}>
          ✖
        </button>

        <h2>{isEdit ? "Редагувати книгу" : "Додати книгу"}</h2>

        <form className="book-form" onSubmit={onSubmit} noValidate>
          <input type="text" placeholder="Назва" {...register("title")} />
          <FieldError message={errors.title?.message} />

          <input type="text" placeholder="Автор" {...register("author")} />
          <FieldError message={errors.author?.message} />

          <input type="text" placeholder="Жанр" {...register("genre")} />
          <FieldError message={errors.genre?.message} />

          <div className="book-form__cover-block">
            <span className="form-label">Обкладинка</span>
            {previewSrc && (
              <img
                src={previewSrc}
                alt={title ? `Обкладинка «${title}»` : "Прев'ю обкладинки"}
                className="book-form__cover-preview"
              />
            )}
            <label className="book-form__file-label">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="book-form__file-input"
                disabled={isUploading || isSubmitting || saving}
                onChange={handleCoverFileChange}
              />
              {isUploading ? "Завантаження…" : "Завантажити зображення"}
            </label>
            {uploadError && <span className="error-text">{uploadError}</span>}
            <span className="form-hint">Або вкажіть URL обкладинки</span>
            <input
              type="url"
              placeholder="https://…"
              {...register("coverUrl")}
            />
            <FieldError message={errors.coverUrl?.message} />
          </div>

          <textarea placeholder="Опис" rows={4} {...register("description")} />
          <FieldError message={errors.description?.message} />

          <div className="book-form__row">
            <label>
              Рейтинг (0–5)
              <input
                type="number"
                min="0"
                max="5"
                step="1"
                {...register("rating")}
              />
              <FieldError message={errors.rating?.message} />
            </label>
            <label>
              Ціна (грн)
              <input type="number" min="0" step="1" {...register("price")} />
              <FieldError message={errors.price?.message} />
            </label>
            <label>
              Вільних місць
              <input
                type="number"
                min="0"
                step="1"
                {...register("availableSpots")}
              />
              <FieldError message={errors.availableSpots?.message} />
            </label>
          </div>

          {apiError && <p className="error-text">{apiError}</p>}

          <button
            type="submit"
            className="join-button"
            disabled={isSubmitting || saving || isUploading}
          >
            {isSubmitting || saving
              ? "Збереження…"
              : isEdit
                ? "Зберегти"
                : "Створити"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BookFormModal;
