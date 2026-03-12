import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ApiError } from "@/lib/api";
import * as tasksApi from "@/lib/api/tasks";
import TaskDetailPage from "../page";

const mockNotFound = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
);

vi.mock("next/navigation", () => ({
  notFound: mockNotFound,
}));

vi.mock("@/i18n/routing", () => ({
  Link: ({ children, href, ...props }: any) => <a href={href} {...props}>{children}</a>,
}));

vi.mock("@/components/tasks/delete-task-confirm-button", () => ({
  DeleteTaskConfirmButton: ({
    triggerLabel = "Delete task",
  }: {
    triggerLabel?: string;
  }) => <button type="button">{triggerLabel}</button>,
}));

vi.mock("@/lib/api/tasks", () => ({
  getTaskById: vi.fn(),
}));

describe("TaskDetailPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders edit link when task exists", async () => {
    vi.mocked(tasksApi.getTaskById).mockResolvedValue({
      id: "task-1",
      title: "Task one",
      description: "Description",
      status: "pending",
      priority: "medium",
      dueDate: "2026-03-08T12:00:00.000Z",
      assignee: "ada@example.com",
      createdAt: "2026-03-07T12:00:00.000Z",
      updatedAt: "2026-03-07T12:00:00.000Z",
    } as never);

    const result = await TaskDetailPage({
      params: Promise.resolve({ id: "task-1" }),
    });

    render(result);

    expect(tasksApi.getTaskById).toHaveBeenCalledWith("task-1");
    expect(screen.getByRole("link", { name: /editTask/i })).toHaveAttribute(
      "href",
      "/tasks/task-1/edit",
    );
    expect(screen.getByRole("button", { name: /deleteTask/i })).toBeDefined();
  });

  it("calls notFound for missing task", async () => {
    vi.mocked(tasksApi.getTaskById).mockRejectedValue(
      new ApiError({
        status: 404,
        message: "Task not found",
        url: "http://localhost/tasks/missing",
        method: "GET",
      }),
    );

    await expect(
      TaskDetailPage({
        params: Promise.resolve({ id: "missing" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(mockNotFound).toHaveBeenCalled();
  });
});
