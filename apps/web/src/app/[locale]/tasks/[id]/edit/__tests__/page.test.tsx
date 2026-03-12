import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ApiError } from "@/lib/api";
import * as tasksApi from "@/lib/api/tasks";
import EditTaskPage from "../page";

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

vi.mock("@/components/tasks/task-form", () => ({
  TaskForm: ({ mode, taskId }: { mode: string; taskId?: string }) => (
    <div data-testid="task-form-props">{`${mode}:${taskId ?? ""}`}</div>
  ),
}));

vi.mock("@/lib/api/tasks", () => ({
  getTaskById: vi.fn(),
}));

describe("EditTaskPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads task and renders edit form", async () => {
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

    const result = await EditTaskPage({
      params: Promise.resolve({ id: "task-1" }),
    });

    render(result);

    expect(tasksApi.getTaskById).toHaveBeenCalledWith("task-1");
    expect(screen.getByText(/editTaskPageTitle/i)).toBeDefined();
    expect(screen.getByTestId("task-form-props")).toHaveTextContent(
      "edit:task-1",
    );
  });

  it("calls notFound when task does not exist", async () => {
    vi.mocked(tasksApi.getTaskById).mockRejectedValue(
      new ApiError({
        status: 404,
        message: "Task not found",
        url: "http://localhost/tasks/missing",
        method: "GET",
      }),
    );

    await expect(
      EditTaskPage({
        params: Promise.resolve({ id: "missing" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(mockNotFound).toHaveBeenCalled();
  });
});
