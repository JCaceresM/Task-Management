import { describe, it, expect, vi, beforeEach } from "vitest";
import { ApiError, FetchClient } from "../index";

const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("FetchClient", () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  it("builds URL with query params and ignores null/undefined", async () => {
    const client = new FetchClient({
      baseUrl: "http://localhost:3001",
      fetchFn: mockFetch,
    });
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ ok: true }),
    });

    await client.get("/tasks", {
      query: {
        status: "pending",
        priority: "high",
        page: 1,
        ignored: undefined,
        empty: null,
      },
    });

    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:3001/tasks?status=pending&priority=high&page=1",
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("serializes object body as JSON and sets Content-Type", async () => {
    const client = new FetchClient({
      baseUrl: "http://localhost:3001",
      fetchFn: mockFetch,
    });
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ id: "1" }),
    });

    await client.post("/tasks", { title: "Test task" });

    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:3001/tasks",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ title: "Test task" }),
      }),
    );
    const options = mockFetch.mock.calls[0][1] as RequestInit;
    expect(new Headers(options.headers).get("content-type")).toBe(
      "application/json",
    );
  });

  it("does not inject Authorization when auth is false", async () => {
    const getAuthToken = vi.fn().mockResolvedValue("token-123");
    const client = new FetchClient({
      baseUrl: "http://localhost:3001",
      fetchFn: mockFetch,
      getAuthToken,
    });
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ ok: true }),
    });

    await client.get("/tasks");

    expect(getAuthToken).not.toHaveBeenCalled();
    const options = mockFetch.mock.calls[0][1] as RequestInit;
    expect(new Headers(options.headers).get("authorization")).toBeNull();
  });

  it("injects Authorization when auth is true and token resolves", async () => {
    const getAuthToken = vi.fn().mockResolvedValue("token-123");
    const client = new FetchClient({
      baseUrl: "http://localhost:3001",
      fetchFn: mockFetch,
      getAuthToken,
    });
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ ok: true }),
    });

    await client.get("/tasks", { auth: true });

    const options = mockFetch.mock.calls[0][1] as RequestInit;
    expect(new Headers(options.headers).get("authorization")).toBe(
      "Bearer token-123",
    );
  });

  it("throws ApiError 401 when auth is true and token is missing", async () => {
    const client = new FetchClient({
      baseUrl: "http://localhost:3001",
      fetchFn: mockFetch,
      getAuthToken: vi.fn().mockResolvedValue(undefined),
    });

    await expect(client.get("/tasks", { auth: true })).rejects.toMatchObject({
      name: "ApiError",
      status: 401,
      message: "No session token found",
    });
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("throws ApiError on non-ok response with parsed details", async () => {
    const client = new FetchClient({
      baseUrl: "http://localhost:3001",
      fetchFn: mockFetch,
    });
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 409,
      statusText: "Conflict",
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({
        message: "Email already exists",
        details: { field: "email" },
      }),
    });

    await expect(client.post("/auth/register", { email: "test@example.com" }))
      .rejects.toMatchObject({
        name: "ApiError",
        status: 409,
        message: "Email already exists",
        details: { field: "email" },
      });
  });

  it("returns undefined for 204 responses", async () => {
    const client = new FetchClient({
      baseUrl: "http://localhost:3001",
      fetchFn: mockFetch,
    });
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 204,
      headers: new Headers(),
    });

    const result = await client.delete("/tasks/1", { parseAs: "void" });

    expect(result).toBeUndefined();
  });

  it("parses text responses when parseAs is text", async () => {
    const client = new FetchClient({
      baseUrl: "http://localhost:3001",
      fetchFn: mockFetch,
    });
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ "content-type": "text/plain" }),
      text: async () => "pong",
    });

    const result = await client.get<string>("/health", { parseAs: "text" });

    expect(result).toBe("pong");
  });

  it("creates ApiError instances with metadata", () => {
    const error = new ApiError({
      status: 500,
      message: "Internal error",
      details: { traceId: "abc" },
      url: "http://localhost:3001/tasks",
      method: "GET",
    });

    expect(error.name).toBe("ApiError");
    expect(error.status).toBe(500);
    expect(error.url).toBe("http://localhost:3001/tasks");
    expect(error.method).toBe("GET");
    expect(error.details).toEqual({ traceId: "abc" });
  });
});
