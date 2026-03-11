import { describe, it, expect } from "vitest";
import { LoginSchema, RegisterSchema } from "./auth.schema";

describe("Auth Schemas", () => {
  describe("LoginSchema", () => {
    it("validates correct login credentials", () => {
      const result = LoginSchema.safeParse({
        email: "test@example.com",
        password: "password123",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid email", () => {
      const result = LoginSchema.safeParse({
        email: "not-an-email",
        password: "password123",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("Invalid email address");
      }
    });

    it("rejects short passwords", () => {
      const result = LoginSchema.safeParse({
        email: "test@example.com",
        password: "123",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Password must be at least 6 characters",
        );
      }
    });
  });

  describe("RegisterSchema", () => {
    it("validates correct registration data", () => {
      const result = RegisterSchema.safeParse({
        email: "test@example.com",
        password: "password123",
        name: "John Doe",
      });
      expect(result.success).toBe(true);
    });

    it("allows omitting name", () => {
      const result = RegisterSchema.safeParse({
        email: "test@example.com",
        password: "password123",
      });
      expect(result.success).toBe(true);
    });
  });
});
