import type { Book } from "../types/book";

interface FiltersProps {
  search: string;
  setSearch: (value: string) => void;
  genre: string;
  setGenre: (value: string) => void;
  rating: string;
  setRating: (value: string) => void;
  books: Book[];
}

function Filters({
  search,
  setSearch,
  genre,
  setGenre,
  rating,
  setRating,
  books,
}: FiltersProps) {
  const genres = ["all", ...new Set(books.map((book) => book.genre))];

  return (
    <div className="filters">
      <input
        type="text"
        placeholder="Пошук за назвою"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select value={genre} onChange={(e) => setGenre(e.target.value)}>
        {genres.map((g) => (
          <option key={g} value={g}>
            {g === "all" ? "Усі жанри" : g}
          </option>
        ))}
      </select>

      <select value={rating} onChange={(e) => setRating(e.target.value)}>
        <option value="all">Будь-який рейтинг</option>
        <option value="1">1</option>
        <option value="2">2</option>
        <option value="3">3</option>
        <option value="4">4</option>
        <option value="5">5</option>
      </select>
    </div>
  );
}

export default Filters;
