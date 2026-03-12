import { describe, it, expect, vi, beforeEach } from "vitest";
import { loginAction, logoutAction, registerAction } from "../actions";
import * as api from "@/lib/api/auth";
import { revalidatePath } from "next/cache";
import { SESSION_TOKEN_COOKIE } from "@/constants/cookies";

// Mock cookies properly
const mockSet = vi.fn();
const mockDelete = vi.fn();
vi.mock("next/headers", () => {
  return {
    cookies: () => ({
      set: mockSet,
      delete: mockDelete,
    }),
  };
});

vi.mock("@/lib/api/auth", () => ({
  login: vi.fn(),
  register: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Server Actions - Auth", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockSet.mockClear();
    mockDelete.mockClear();
  });

  describe("loginAction", () => {
    it("should call api.login, set cookie and revalidate path", async () => {
      const payload = { email: "test@example.com", password: "password" };
      vi.mocked(api.login).mockResolvedValueOnce({
        access_token: "mock_token",
        user: { id: "1", email: "test@example.com" },
      });

      const result = await loginAction(payload);

      expect(api.login).toHaveBeenCalledWith(payload);
      expect(mockSet).toHaveBeenCalledWith(SESSION_TOKEN_COOKIE, "mock_token", expect.any(Object));
      expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
      expect(result.success).toBe(true);
    });

    it("should handle login errors gracefully", async () => {
      vi.mocked(api.login).mockRejectedValueOnce(
        new Error("Invalid credentials"),
      );

      const result = await loginAction({
        email: "test@example.com",
        password: "wrong",
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe("Invalid credentials");
      expect(mockSet).not.toHaveBeenCalled();
    });
  });

  describe("registerAction", () => {
    it("should call api.register, set cookie and revalidate path", async () => {
      const payload = {
        email: "test@new.com",
        password: "password",
        name: "Test User",
      };
      vi.mocked(api.register).mockResolvedValueOnce({
        access_token: "new_token",
        user: { id: "2", email: "test@new.com", name: "Test User" },
      });

      const result = await registerAction(payload);

      expect(api.register).toHaveBeenCalledWith(payload);
      expect(mockSet).toHaveBeenCalledWith(SESSION_TOKEN_COOKIE, "new_token", expect.any(Object));
      expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
      expect(result.success).toBe(true);
    });

    it("should handle registration errors gracefully", async () => {
      vi.mocked(api.register).mockRejectedValueOnce(
        new Error("Email already exists"),
      );

      const result = await registerAction({
        email: "test@new.com",
        password: "123",
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe("Email already exists");
    });
  });

  describe("logoutAction", () => {
    it("should delete session cookie and revalidate root path", async () => {
      const result = await logoutAction();

      expect(mockDelete).toHaveBeenCalledWith(SESSION_TOKEN_COOKIE);
      expect(revalidatePath).toHaveBeenCalledWith("/");
      expect(result).toEqual({ success: true, data: null });
    });

    it("should return failure when cookie deletion throws", async () => {
      mockDelete.mockImplementationOnce(() => {
        throw new Error("Delete failed");
      });

      const result = await logoutAction();

      expect(result).toEqual({ success: false, error: "Failed to logout" });
    });
  });
});
