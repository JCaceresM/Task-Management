import { beforeEach, describe, expect, it, vi } from "vitest";
import * as authApi from "@/lib/api/auth";
import DashboardLayout from "../layout";

const mockRedirect = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
);
const mockNotFound = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
);

vi.mock("next/navigation", () => ({
  redirect: mockRedirect,
  notFound: mockNotFound,
}));

vi.mock("@/i18n/routing", () => ({
  useRouter: vi.fn(),
  usePathname: vi.fn(),
  Link: ({ children, href, ...props }: any) => <a href={href} {...props}>{children}</a>,
}));

vi.mock("@/lib/api/auth", () => ({
  getSession: vi.fn(),
}));

describe("DashboardLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects to /login when session does not exist", async () => {
    (authApi.getSession as any).mockResolvedValue(null);

    await expect(
      DashboardLayout({
        children: "Protected",
        params: Promise.resolve({ dashboard: "dashboard" }),
      }),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(mockRedirect).toHaveBeenCalledWith("/login");
  });

  it("renders 404 when logged-in user requests unknown root slug", async () => {
    (authApi.getSession as any).mockResolvedValue({
      token: "token",
      user: { id: "1", email: "test@example.com" },
    });

    await expect(
      DashboardLayout({
        children: "Protected",
        params: Promise.resolve({ dashboard: "unknown" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(mockNotFound).toHaveBeenCalledTimes(1);
  });

  it("renders children for /dashboard when user is logged in", async () => {
    (authApi.getSession as any).mockResolvedValue({
      token: "token",
      user: { id: "1", email: "test@example.com" },
    });

    const result = await DashboardLayout({
      children: "Protected",
      params: Promise.resolve({ dashboard: "dashboard" }),
    });

    expect(result).toBeDefined();
  });
});
