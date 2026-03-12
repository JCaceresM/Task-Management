import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { LoginForm } from "../login-form";
import { loginAction } from "@/app/[locale]/(auth)/actions";
import { useRouter } from "@/i18n/routing";

vi.mock("@/app/[locale]/(auth)/actions", () => ({
  loginAction: vi.fn(),
}));

vi.mock("@/i18n/routing", () => ({
  useRouter: vi.fn(),
}));

describe("LoginForm", () => {
  const mockPush = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue({ push: mockPush });
  });

  it("should render correctly", () => {
    render(<LoginForm />);
    expect(screen.getByLabelText(/Email/i)).toBeDefined();
    expect(screen.getByLabelText(/Password/i)).toBeDefined();
    expect(screen.getByRole("button", { name: /Login/i })).toBeDefined();
  });

  it("should show validation errors on invalid submit", async () => {
    render(<LoginForm />);
    fireEvent.click(screen.getByRole("button", { name: /Login/i }));

    await waitFor(() => {
      expect(screen.getByText(/Invalid email address/i)).toBeDefined();
      expect(screen.getByText(/Password must be at least 6 characters/i)).toBeDefined();
    });
    expect(loginAction).not.toHaveBeenCalled();
  });

  it("should call loginAction and redirect on success", async () => {
    (loginAction as any).mockResolvedValue({ success: true, data: { user: { id: "1" } } });
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /Login/i }));

    await waitFor(() => {
      expect(loginAction).toHaveBeenCalledWith({ email: "test@example.com", password: "password123" });
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("should show server validation errors", async () => {
    (loginAction as any).mockResolvedValue({ success: false, error: "Invalid credentials" });
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /Login/i }));

    await waitFor(() => {
      expect(screen.getByText("Invalid credentials")).toBeDefined();
    });
    expect(mockPush).not.toHaveBeenCalled();
  });
});
