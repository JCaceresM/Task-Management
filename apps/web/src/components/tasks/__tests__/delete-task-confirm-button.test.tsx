import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { deleteTaskAction } from "@/app/[locale]/tasks/actions";
import { useRouter } from "@/i18n/routing";
import { DeleteTaskConfirmButton } from "../delete-task-confirm-button";

vi.mock("@/app/[locale]/tasks/actions", () => ({
  deleteTaskAction: vi.fn(),
}));

vi.mock("@/i18n/routing", () => ({
  useRouter: vi.fn(),
}));

describe("DeleteTaskConfirmButton", () => {
  const mockReplace = vi.fn();
  const mockRefresh = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({
      replace: mockReplace,
      refresh: mockRefresh,
    } as never);
  });

  it("deletes task and refreshes current page", async () => {
    vi.mocked(deleteTaskAction).mockResolvedValue({
      success: true,
    } as never);

    render(
      <DeleteTaskConfirmButton
        taskId="task-1"
        taskTitle="Task one"
        triggerLabel="Delete from table"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete from table" }));
    fireEvent.click(screen.getByRole("button", { name: "delete" }));

    await waitFor(() => {
      expect(deleteTaskAction).toHaveBeenCalledWith("task-1");
      expect(mockRefresh).toHaveBeenCalled();
      expect(mockReplace).not.toHaveBeenCalled();
    });
  });

  it("redirects after delete when redirectTo is provided", async () => {
    vi.mocked(deleteTaskAction).mockResolvedValue({
      success: true,
    } as never);

    render(
      <DeleteTaskConfirmButton
        taskId="task-1"
        taskTitle="Task one"
        triggerLabel="Delete from detail"
        redirectTo="/tasks"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete from detail" }));
    fireEvent.click(screen.getByRole("button", { name: "delete" }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/tasks");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it("shows action error message when delete fails", async () => {
    vi.mocked(deleteTaskAction).mockResolvedValue({
      success: false,
      error: "Failed to delete task",
    } as never);

    render(
      <DeleteTaskConfirmButton
        taskId="task-1"
        triggerLabel="Delete with error"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete with error" }));
    fireEvent.click(screen.getByRole("button", { name: "delete" }));

    await waitFor(() => {
      expect(screen.getByText("Failed to delete task")).toBeDefined();
    });
    expect(mockRefresh).not.toHaveBeenCalled();
  });
});
