import { beforeEach, describe, expect, it, vi } from "vitest";
import * as authApi from "@/lib/api/auth";
import TasksLayout from "../layout";

const mockRedirect = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
);

vi.mock("next/navigation", () => ({
  redirect: mockRedirect,
}));

vi.mock("@/i18n/routing", () => ({
  useRouter: vi.fn(),
  usePathname: vi.fn(),
  Link: ({ children, href, ...props }: any) => <a href={href} {...props}>{children}</a>,
}));

vi.mock("@/lib/api/auth", () => ({
  getSession: vi.fn(),
}));

describe("TasksLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects to /login when session does not exist", async () => {
    (authApi.getSession as any).mockResolvedValue(null);

    await expect(
      TasksLayout({
        children: "Tasks content",
      }),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(mockRedirect).toHaveBeenCalledWith("/login");
  });

  it("renders children when session exists", async () => {
    (authApi.getSession as any).mockResolvedValue({
      token: "token",
      user: { id: "1", email: "test@example.com" },
    });

    const result = await TasksLayout({
      children: "Tasks content",
    });

    expect(result).toBeDefined();
  });
});
