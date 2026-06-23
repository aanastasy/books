import { screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderApp } from "./test/testUtils";

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL) => {
      const url = String(input);

      if (url.includes("/books")) {
        return Promise.resolve({
          ok: true,
          status: 200,
          text: () => Promise.resolve(JSON.stringify([])),
        } as Response);
      }

      if (url.includes("/me")) {
        return Promise.resolve({
          ok: false,
          status: 401,
          text: () =>
            Promise.resolve(JSON.stringify({ message: "Unauthorized" })),
        } as Response);
      }

      return Promise.resolve({
        ok: false,
        status: 404,
        text: () => Promise.resolve(""),
      } as Response);
    }),
  );
});

describe("App", () => {
  it("renders book clubs heading on catalog route", async () => {
    renderApp();

    expect(await screen.findByText(/Книжкові клуби/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Каталог книг/i }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getAllByRole("button", { name: "Увійти" }).length).toBeGreaterThan(0);
    });
  });
});
