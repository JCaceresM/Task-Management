import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AppNavbar } from "../app-navbar";
import { logoutAction } from "@/app/[locale]/(auth)/actions";
import { usePathname, useRouter } from "@/i18n/routing";

vi.mock("@/app/[locale]/(auth)/actions", () => ({
  logoutAction: vi.fn(),
}));

vi.mock("@/i18n/routing", () => ({
  useRouter: vi.fn(),
  usePathname: vi.fn(),
  Link: ({ children, href, ...props }: any) => <a href={href} {...props}>{children}</a>,
}));

describe("AppNavbar", () => {
  const mockReplace = vi.fn();
  const mockRefresh = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({
      replace: mockReplace,
      refresh: mockRefresh,
    } as never);
    vi.mocked(usePathname).mockReturnValue("/dashboard");
  });

  it("shows user name and navigation links", () => {
    render(
      <AppNavbar
        user={{
          id: "u1",
          email: "ada@example.com",
          name: "Ada Lovelace",
        }}
      />,
    );

    expect(screen.getByText("Ada Lovelace")).toBeDefined();
    expect(screen.getByRole("link", { name: "dashboard" })).toHaveAttribute(
      "href",
      "/dashboard",
    );
    expect(screen.getByRole("link", { name: "tasks" })).toHaveAttribute(
      "href",
      "/tasks",
    );
  });

  it("falls back to email when name is null", () => {
    render(
      <AppNavbar
        user={{
          id: "u1",
          email: "ada@example.com",
          name: null,
        }}
      />,
    );

    expect(screen.getByText("ada@example.com")).toBeDefined();
  });

  it("runs logout action and redirects to login", async () => {
    vi.mocked(logoutAction).mockResolvedValue({
      success: true,
      data: null,
    } as never);

    render(
      <AppNavbar
        user={{
          id: "u1",
          email: "ada@example.com",
          name: "Ada",
        }}
      />,
    );

    fireEvent.pointerDown(screen.getByRole("button", { name: /Ada/i }));
    fireEvent.click(await screen.findByText("logout"));

    await waitFor(() => {
      expect(logoutAction).toHaveBeenCalled();
      expect(mockReplace).toHaveBeenCalledWith("/login");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });
});
