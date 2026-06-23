import { describe, expect, it } from "vitest";
import { bookFormSchema } from "./book.schema";

const validBook = {
  title: "Test Book",
  author: "Author Name",
  genre: "Fiction",
  rating: "4",
  coverUrl: "https://example.com/cover.jpg",
  description: "A description",
  price: "100",
  availableSpots: "10",
};

describe("bookFormSchema", () => {
  it("accepts valid input", () => {
    const result = bookFormSchema.safeParse(validBook);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.rating).toBe(4);
      expect(result.data.price).toBe(100);
    }
  });

  it("rejects empty title", () => {
    const result = bookFormSchema.safeParse({ ...validBook, title: "" });
    expect(result.success).toBe(false);
  });

  it("rejects invalid cover URL", () => {
    const result = bookFormSchema.safeParse({
      ...validBook,
      coverUrl: "not-a-url",
    });
    expect(result.success).toBe(false);
  });

  it("accepts uploaded cover URL from API", () => {
    const result = bookFormSchema.safeParse({
      ...validBook,
      coverUrl: "http://localhost:3000/uploads/covers/abc.jpg",
    });
    expect(result.success).toBe(true);
  });

  it("rejects rating above 5", () => {
    const result = bookFormSchema.safeParse({ ...validBook, rating: "6" });
    expect(result.success).toBe(false);
  });
});
