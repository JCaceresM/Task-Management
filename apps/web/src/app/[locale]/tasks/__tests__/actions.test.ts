import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createTaskAction,
  updateTaskAction,
  deleteTaskAction,
} from "../actions";
import * as api from "@/lib/api/tasks";
import { revalidatePath } from "next/cache";

vi.mock("@/lib/api/tasks", () => ({
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Server Actions - Tasks", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("createTaskAction", () => {
    it("should call api.createTask and revalidatePath", async () => {
      const payload = { title: "New", priority: "high" as const };
      (api.createTask as any).mockResolvedValueOnce({ id: "1", ...payload });

      const result = await createTaskAction(payload);

      expect(api.createTask).toHaveBeenCalledWith(payload);
      expect(revalidatePath).toHaveBeenCalledWith("/tasks");
      expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
      expect(result.success).toBe(true);
      expect(result.data).toHaveProperty("id", "1");
    });

    it("should handle API errors gracefully", async () => {
      (api.createTask as any).mockRejectedValueOnce(new Error("API Error"));

      const result = await createTaskAction({ title: "New" });

      expect(result.success).toBe(false);
      expect(result.error).toBe("Failed to create task");
      expect(revalidatePath).not.toHaveBeenCalled();
    });
  });

  describe("updateTaskAction", () => {
    it("should call api.updateTask and revalidate tasks and dashboard paths", async () => {
      const payload = { title: "Updated" };
      (api.updateTask as any).mockResolvedValueOnce({
        id: "1",
        title: "Updated",
      });

      const result = await updateTaskAction("1", payload);

      expect(api.updateTask).toHaveBeenCalledWith("1", payload);
      expect(revalidatePath).toHaveBeenCalledWith("/tasks");
      expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
      expect(revalidatePath).toHaveBeenCalledWith("/tasks/1");
      expect(result.success).toBe(true);
    });

    it("should return error on failure", async () => {
      (api.updateTask as any).mockRejectedValueOnce(new Error("Update failed"));

      const result = await updateTaskAction("1", { title: "Fail" });

      expect(result.success).toBe(false);
      expect(result.error).toBe("Failed to update task");
    });
  });

  describe("deleteTaskAction", () => {
    it("should call api.deleteTask and revalidate tasks and dashboard paths", async () => {
      (api.deleteTask as any).mockResolvedValueOnce(undefined);

      const result = await deleteTaskAction("123");

      expect(api.deleteTask).toHaveBeenCalledWith("123");
      expect(revalidatePath).toHaveBeenCalledWith("/tasks");
      expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
      expect(result.success).toBe(true);
    });
  });
});
