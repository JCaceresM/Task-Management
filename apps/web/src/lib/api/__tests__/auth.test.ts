import { describe, it, expect, vi, beforeEach } from "vitest";

const mockCookies = vi.hoisted(() => vi.fn());

vi.mock("next/headers", () => ({
  cookies: mockCookies,
}));

import { login, register, whoAmI, getSession } from "../auth";

const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("Auth API calls", () => {
  beforeEach(() => {
    mockFetch.mockClear();
    mockCookies.mockReset();
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:3001";
  });

  describe("login", () => {
    it("should make POST request to /auth/login and return data on success", async () => {
      const mockResponse = {
        access_token: "token",
        user: { id: "1", email: "test@example.com" },
      };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => mockResponse,
      });

      const result = await login({
        email: "test@example.com",
        password: "password",
      });

      expect(mockFetch).toHaveBeenCalledWith("http://localhost:3001/auth/login", {
        method: "POST",
        headers: expect.any(Headers),
        body: JSON.stringify({ email: "test@example.com", password: "password" }),
        cache: undefined,
        signal: undefined,
      });
      expect(result).toEqual(mockResponse);
    });

    it("should throw error if response is not ok", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: "Unauthorized",
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({ message: "Invalid credentials" }),
      });

      await expect(
        login({ email: "test@example.com", password: "password" }),
      ).rejects.toThrow("Invalid credentials");
    });
  });

  describe("register", () => {
    it("should make POST request to /auth/register and return data on success", async () => {
      const mockResponse = {
        access_token: "token",
        user: { id: "1", email: "test@example.com", name: "Test" },
      };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => mockResponse,
      });

      const result = await register({
        email: "test@example.com",
        password: "password",
        name: "Test",
      });

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/auth/register",
        {
          method: "POST",
          headers: expect.any(Headers),
          body: JSON.stringify({
            email: "test@example.com",
            password: "password",
            name: "Test",
          }),
          cache: undefined,
          signal: undefined,
        },
      );
      expect(result).toEqual(mockResponse);
    });
  });

  describe("whoAmI", () => {
    it("should request /user/whoami with bearer token from cookie", async () => {
      mockCookies.mockResolvedValueOnce({
        get: vi.fn().mockReturnValue({ value: "session-token" }),
      });
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({ id: "1", email: "test@example.com", name: "Test" }),
      });

      const result = await whoAmI();

      expect(mockFetch).toHaveBeenCalledWith("http://localhost:3001/user/whoami", {
        method: "GET",
        headers: expect.any(Headers),
        cache: undefined,
        signal: undefined,
      });
      const headers = (mockFetch.mock.calls[0][1] as RequestInit).headers;
      const normalizedHeaders = new Headers(headers);
      expect(normalizedHeaders.get("content-type")).toBe("application/json");
      expect(normalizedHeaders.get("authorization")).toBe(
        "Bearer session-token",
      );
      expect(result).toEqual({ id: "1", email: "test@example.com", name: "Test" });
    });

    it("should fail if token is missing", async () => {
      mockCookies.mockResolvedValueOnce({
        get: vi.fn().mockReturnValue(undefined),
      });

      await expect(whoAmI()).rejects.toMatchObject({
        message: "No session token found",
        status: 401,
      });
    });
  });

  describe("getSession", () => {
    it("returns null when no session token is present", async () => {
      mockCookies.mockResolvedValueOnce({
        get: vi.fn().mockReturnValue(undefined),
      });

      const result = await getSession();

      expect(result).toBeNull();
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("returns token and user when whoAmI succeeds", async () => {
      mockCookies.mockResolvedValueOnce({
        get: vi.fn().mockReturnValue({ value: "session-token" }),
      });
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({ id: "1", email: "test@example.com", name: "Test" }),
      });

      const result = await getSession();

      expect(result).toEqual({
        token: "session-token",
        user: { id: "1", email: "test@example.com", name: "Test" },
      });
    });
  });
});
