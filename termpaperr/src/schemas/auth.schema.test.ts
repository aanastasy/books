import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema, resendEmailSchema } from "./auth.schema";

describe("loginSchema", () => {
  it("accepts valid credentials", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "password123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects short password", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "short",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = loginSchema.safeParse({
      email: "not-email",
      password: "password123",
    });
    expect(result.success).toBe(false);
  });
});

describe("registerSchema", () => {
  it("accepts valid registration", () => {
    const result = registerSchema.safeParse({
      name: "Jane Doe",
      email: "user@example.com",
      password: "password123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = registerSchema.safeParse({
      name: "",
      email: "user@example.com",
      password: "password123",
    });
    expect(result.success).toBe(false);
  });
});

describe("resendEmailSchema", () => {
  it("accepts valid email", () => {
    expect(
      resendEmailSchema.safeParse({ email: "user@example.com" }).success,
    ).toBe(true);
  });

  it("rejects empty email", () => {
    expect(resendEmailSchema.safeParse({ email: "" }).success).toBe(false);
  });
});
