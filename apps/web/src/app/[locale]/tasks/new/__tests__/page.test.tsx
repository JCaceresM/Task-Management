import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import NewTaskPage from "../page";

vi.mock("@/i18n/routing", () => ({
  Link: ({ children, href, ...props }: any) => <a href={href} {...props}>{children}</a>,
}));

vi.mock("@/components/tasks/task-form", () => ({
  TaskForm: ({ mode }: { mode: string }) => (
    <div data-testid="task-form-mode">{mode}</div>
  ),
}));

describe("NewTaskPage", () => {
  it("renders create task form", async () => {
    const result = await NewTaskPage();
    render(result);

    expect(screen.getByText(/createTaskPageTitle/i)).toBeDefined();
    expect(screen.getByTestId("task-form-mode")).toHaveTextContent("create");
  });
});
