export const queryKeys = {
  all: ["tupanastya"] as const,
  books: () => [...queryKeys.all, "books"] as const,
  book: (id: string) => [...queryKeys.books(), id] as const,
  bookRegistrations: (bookId: string) =>
    [...queryKeys.book(bookId), "registrations"] as const,
  me: () => [...queryKeys.all, "me"] as const,
  registrations: () => [...queryKeys.all, "registrations"] as const,
  myRegistrations: () => [...queryKeys.registrations(), "my"] as const,
};
