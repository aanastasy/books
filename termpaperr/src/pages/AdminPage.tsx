import AdminPanel from "../components/AdminPanel";
import { useBooksQuery } from "../query/hooks/useBooks";

export default function AdminPage() {
  const { books, isLoading, error } = useBooksQuery();

  return (
    <AdminPanel books={books} loading={isLoading} error={error} />
  );
}
