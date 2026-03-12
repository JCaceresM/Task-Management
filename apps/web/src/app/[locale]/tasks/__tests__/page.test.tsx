import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import * as tasksApi from "@/lib/api/tasks";
import TasksPage from "../page";

vi.mock("@/lib/api/tasks", () => ({
  getTasks: vi.fn(),
}));

vi.mock("@/i18n/routing", () => ({
  useRouter: vi.fn(),
  usePathname: vi.fn(),
  Link: ({ children, href, ...props }: any) => <a href={href} {...props}>{children}</a>,
}));

vi.mock("@/components/tasks/delete-task-confirm-button", () => ({
  DeleteTaskConfirmButton: ({
    triggerLabel = "Delete",
  }: {
    triggerLabel?: string;
  }) => <button type="button">{triggerLabel}</button>,
}));

describe("TasksPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders table, filters and actions for tasks", async () => {
    vi.mocked(tasksApi.getTasks).mockResolvedValue([
      {
        id: "task-1",
        title: "Task one",
        status: "pending",
        priority: "high",
        assignee: "ada@example.com",
        dueDate: "2026-03-08T12:00:00.000Z",
        createdAt: "2026-03-07T12:00:00.000Z",
        updatedAt: "2026-03-07T12:00:00.000Z",
      },
    ] as never);

    const result = await TasksPage({
      searchParams: Promise.resolve({}),
    });

    render(result);

    expect(screen.getByRole("link", { name: /createTask/i })).toHaveAttribute(
      "href",
      "/tasks/new",
    );
    expect(screen.getByLabelText("status")).toBeDefined();
    expect(screen.getByLabelText("priority")).toBeDefined();
    expect(screen.getByLabelText("assignee")).toBeDefined();
    expect(screen.getByLabelText("sortBy")).toBeDefined();
    expect(screen.getByLabelText("sortOrder")).toBeDefined();
    expect(screen.getByRole("button", { name: "apply" })).toBeDefined();
    expect(screen.getByRole("link", { name: "reset" })).toHaveAttribute(
      "href",
      "/tasks",
    );
    expect(screen.getByRole("columnheader", { name: "tableTitle" })).toBeDefined();
    expect(screen.getByRole("columnheader", { name: "tableStatus" })).toBeDefined();
    expect(screen.getByRole("columnheader", { name: "tablePriority" })).toBeDefined();
    expect(screen.getByRole("columnheader", { name: "tableAssignee" })).toBeDefined();
    expect(screen.getByRole("columnheader", { name: "tableDueDate" })).toBeDefined();
    expect(screen.getByRole("columnheader", { name: "tableUpdated" })).toBeDefined();
    expect(screen.getByRole("columnheader", { name: "tableActions" })).toBeDefined();
    expect(screen.getByRole("link", { name: "Task one" })).toHaveAttribute(
      "href",
      "/tasks/task-1",
    );
    expect(screen.getByRole("link", { name: "view" })).toHaveAttribute(
      "href",
      "/tasks/task-1",
    );
    expect(screen.getByRole("link", { name: "edit" })).toHaveAttribute(
      "href",
      "/tasks/task-1/edit",
    );
    expect(screen.getByRole("button", { name: "delete" })).toBeDefined();
  });

  it("passes valid search params to getTasks", async () => {
    vi.mocked(tasksApi.getTasks).mockResolvedValue([] as never);

    const result = await TasksPage({
      searchParams: Promise.resolve({
        status: "pending",
        priority: "high",
        assignee: "ada@example.com",
        sortBy: "dueDate",
        sortOrder: "asc",
      }),
    });

    render(result);

    expect(tasksApi.getTasks).toHaveBeenCalledWith({
      status: "pending",
      priority: "high",
      assignee: "ada@example.com",
      sortBy: "dueDate",
      sortOrder: "asc",
    });
  });

  it("ignores invalid search params and keeps safe defaults", async () => {
    vi.mocked(tasksApi.getTasks).mockResolvedValue([] as never);

    const result = await TasksPage({
      searchParams: Promise.resolve({
        status: "bad-value",
        priority: "urgent",
        sortBy: "name",
        sortOrder: "up",
        assignee: "   ",
      }),
    });

    render(result);

    expect(tasksApi.getTasks).toHaveBeenCalledWith({
      sortOrder: "desc",
    });
  });
});
