import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTaskStatistics,
} from "../tasks";
import { TaskFilter } from "@tasks/shared";
import { SESSION_TOKEN_COOKIE } from "@/constants/cookies";

const mockCookies = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: mockCookies,
}));

const mockFetch = vi.fn();
global.fetch = mockFetch;

function mockAuthCookie(token = "session-token") {
  mockCookies.mockResolvedValue({
    get: vi.fn().mockImplementation((name: string) => {
      if (name === SESSION_TOKEN_COOKIE) {
        return { value: token };
      }
      return undefined;
    }),
  });
}

describe("API Client - Tasks", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockFetch.mockClear();
    mockCookies.mockReset();
  });

  const MOCK_API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

  describe("getTasks", () => {
    it("should fetch tasks without filters", async () => {
      mockAuthCookie();
      const mockTasks = [{ id: "1", title: "Task 1" }];
      (mockFetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => mockTasks,
      });

      const result = await getTasks({});

      expect(mockFetch).toHaveBeenCalledWith(`${MOCK_API_URL}/tasks`, {
        method: "GET",
        headers: expect.any(Headers),
        cache: undefined,
        signal: undefined,
      });
      const headers = new Headers((mockFetch.mock.calls[0][1] as RequestInit).headers);
      expect(headers.get("authorization")).toBe("Bearer session-token");
      expect(result).toEqual(mockTasks);
    });

    it("should fetch tasks with filters", async () => {
      mockAuthCookie();
      (mockFetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => [],
      });

      const filters: TaskFilter = {
        status: "pending",
        priority: "high",
        sortBy: "dueDate",
        sortOrder: "asc",
      };
      await getTasks(filters);

      expect(mockFetch).toHaveBeenCalledWith(
        `${MOCK_API_URL}/tasks?status=pending&priority=high&sortBy=dueDate&sortOrder=asc`,
        expect.objectContaining({
          method: "GET",
          headers: expect.any(Headers),
        }),
      );
    });

    it("should throw error on bad response", async () => {
      mockAuthCookie();
      (mockFetch as any).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({ message: "Failed to fetch tasks" }),
      });

      await expect(getTasks({ status: "completed" })).rejects.toThrow(
        "Failed to fetch tasks",
      );
    });
  });

  describe("getTaskById", () => {
    it("should fetch a single task by ID", async () => {
      mockAuthCookie();
      const mockTask = { id: "123", title: "Task" };
      (mockFetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => mockTask,
      });

      const result = await getTaskById("123");

      expect(mockFetch).toHaveBeenCalledWith(
        `${MOCK_API_URL}/tasks/123`,
        expect.objectContaining({
          method: "GET",
          headers: expect.any(Headers),
        }),
      );
      const headers = new Headers((mockFetch.mock.calls[0][1] as RequestInit).headers);
      expect(headers.get("authorization")).toBe("Bearer session-token");
      expect(result).toEqual(mockTask);
    });
  });

  describe("createTask", () => {
    it("should post a new task", async () => {
      mockAuthCookie();
      const payload = {
        title: "New Task",
        status: "pending" as const,
        priority: "medium" as const,
      };
      const savedTask = { id: "1", ...payload };

      (mockFetch as any).mockResolvedValueOnce({
        ok: true,
        status: 201,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => savedTask,
      });

      const result = await createTask(payload);

      expect(mockFetch).toHaveBeenCalledWith(
        `${MOCK_API_URL}/tasks`,
        expect.objectContaining({
          method: "POST",
          headers: expect.any(Headers),
          body: JSON.stringify(payload),
        }),
      );
      const headers = new Headers((mockFetch.mock.calls[0][1] as RequestInit).headers);
      expect(headers.get("authorization")).toBe("Bearer session-token");
      expect(headers.get("content-type")).toBe("application/json");
      expect(result).toEqual(savedTask);
    });
  });

  describe("updateTask", () => {
    it("should patch an existing task", async () => {
      mockAuthCookie();
      const payload = { title: "Updated" };
      const savedTask = {
        id: "1",
        title: "Updated",
        status: "pending",
        priority: "medium",
      };

      (mockFetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => savedTask,
      });

      const result = await updateTask("1", payload);

      expect(mockFetch).toHaveBeenCalledWith(
        `${MOCK_API_URL}/tasks/1`,
        expect.objectContaining({
          method: "PATCH",
          headers: expect.any(Headers),
          body: JSON.stringify(payload),
        }),
      );
      const headers = new Headers((mockFetch.mock.calls[0][1] as RequestInit).headers);
      expect(headers.get("authorization")).toBe("Bearer session-token");
      expect(result).toEqual(savedTask);
    });
  });

  describe("deleteTask", () => {
    it("should send a delete request properly", async () => {
      mockAuthCookie();
      (mockFetch as any).mockResolvedValueOnce({
        ok: true,
        status: 204,
        headers: new Headers(),
      });

      await deleteTask("123");

      expect(mockFetch).toHaveBeenCalledWith(
        `${MOCK_API_URL}/tasks/123`,
        expect.objectContaining({
          method: "DELETE",
          headers: expect.any(Headers),
        }),
      );
      const headers = new Headers((mockFetch.mock.calls[0][1] as RequestInit).headers);
      expect(headers.get("authorization")).toBe("Bearer session-token");
    });
  });

  describe("getTaskStatistics", () => {
    it("should fetch statistics", async () => {
      mockAuthCookie();
      const mockStats = { byStatus: { pending: 1 }, byPriority: { high: 1 } };
      (mockFetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => mockStats,
      });

      const result = await getTaskStatistics();

      expect(mockFetch).toHaveBeenCalledWith(
        `${MOCK_API_URL}/tasks/statistics`,
        expect.objectContaining({
          method: "GET",
          headers: expect.any(Headers),
        }),
      );
      const headers = new Headers((mockFetch.mock.calls[0][1] as RequestInit).headers);
      expect(headers.get("authorization")).toBe("Bearer session-token");
      expect(result).toEqual(mockStats);
    });
  });
});
