import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Task } from "@tasks/shared";
import { useRouter } from "@/i18n/routing";
import { createTaskAction, updateTaskAction } from "@/app/[locale]/tasks/actions";
import { TaskForm } from "../task-form";

vi.mock("@/app/[locale]/tasks/actions", () => ({
  createTaskAction: vi.fn(),
  updateTaskAction: vi.fn(),
}));

vi.mock("@/i18n/routing", () => ({
  useRouter: vi.fn(),
}));

const initialTask: Task = {
  id: "task-1",
  title: "Initial task",
  description: "Initial description",
  status: "pending",
  priority: "medium",
  dueDate: "2026-03-10T14:00:00.000Z",
  assignee: "ada@example.com",
  createdAt: "2026-03-07T14:00:00.000Z",
  updatedAt: "2026-03-07T14:00:00.000Z",
};

describe("TaskForm", () => {
  const mockPush = vi.fn();
  const mockRefresh = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({
      push: mockPush,
      refresh: mockRefresh,
    } as never);
  });

  it("renders all form fields in create mode", () => {
    render(<TaskForm mode="create" />);

    expect(screen.getByLabelText(/titleLabel/i)).toBeDefined();
    expect(screen.getByLabelText(/descriptionLabel/i)).toBeDefined();
    expect(screen.getByLabelText(/status/i)).toBeDefined();
    expect(screen.getByLabelText(/priority/i)).toBeDefined();
    expect(screen.getByLabelText(/dueDate/i)).toBeDefined();
    expect(screen.getByLabelText(/assignee/i)).toBeDefined();
    expect(screen.getByRole("button", { name: /createTaskForm/i })).toBeDefined();
  });

  it("shows zod validation errors and does not submit invalid data", async () => {
    render(<TaskForm mode="create" />);

    fireEvent.change(screen.getByLabelText(/titleLabel/i), {
      target: { value: "ab" },
    });
    fireEvent.click(screen.getByRole("button", { name: /createTaskForm/i }));

    await waitFor(() => {
      expect(screen.getByText(/at least 3 characters/i)).toBeDefined();
    });
    expect(createTaskAction).not.toHaveBeenCalled();
  });

  it("sends create payload with dueDate as ISO and redirects to detail", async () => {
    vi.mocked(createTaskAction).mockResolvedValue({
      success: true,
      data: { id: "task-99" },
    } as never);

    render(<TaskForm mode="create" />);

    fireEvent.change(screen.getByLabelText(/titleLabel/i), {
      target: { value: "Ship release" },
    });
    fireEvent.change(screen.getByLabelText(/dueDate/i), {
      target: { value: "2026-03-08T10:30" },
    });
    fireEvent.change(screen.getByLabelText(/assignee/i), {
      target: { value: "ada@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: /createTaskForm/i }));

    await waitFor(() => {
      expect(createTaskAction).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Ship release",
          status: "pending",
          priority: "medium",
          assignee: "ada@example.com",
          dueDate: new Date("2026-03-08T10:30").toISOString(),
        }),
      );
      expect(mockPush).toHaveBeenCalledWith("/tasks/task-99");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it("loads edit defaults and calls update action", async () => {
    vi.mocked(updateTaskAction).mockResolvedValue({
      success: true,
      data: { id: "task-1" },
    } as never);

    render(<TaskForm mode="edit" taskId="task-1" initialTask={initialTask} />);

    expect((screen.getByLabelText(/titleLabel/i) as HTMLInputElement).value).toBe(
      "Initial task",
    );
    expect((screen.getByLabelText(/descriptionLabel/i) as HTMLTextAreaElement).value).toBe(
      "Initial description",
    );
    expect((screen.getByLabelText(/assignee/i) as HTMLInputElement).value).toBe(
      "ada@example.com",
    );

    fireEvent.change(screen.getByLabelText(/titleLabel/i), {
      target: { value: "Updated task title" },
    });
    fireEvent.click(screen.getByRole("button", { name: /saveChanges/i }));

    await waitFor(() => {
      expect(updateTaskAction).toHaveBeenCalledWith(
        "task-1",
        expect.objectContaining({
          title: "Updated task title",
          status: "pending",
          priority: "medium",
        }),
      );
      expect(mockPush).toHaveBeenCalledWith("/tasks/task-1");
    });
  });

  it("shows server error when update fails", async () => {
    vi.mocked(updateTaskAction).mockResolvedValue({
      success: false,
      error: "Failed to update task",
    } as never);

    render(<TaskForm mode="edit" taskId="task-1" initialTask={initialTask} />);

    fireEvent.click(screen.getByRole("button", { name: /saveChanges/i }));

    await waitFor(() => {
      expect(screen.getByText("Failed to update task")).toBeDefined();
    });
    expect(mockPush).not.toHaveBeenCalled();
  });
});
