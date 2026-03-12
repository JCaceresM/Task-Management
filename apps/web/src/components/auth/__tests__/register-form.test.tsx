import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { RegisterForm } from "../register-form";
import { registerAction } from "@/app/[locale]/(auth)/actions";
import { useRouter } from "@/i18n/routing";

vi.mock("@/app/[locale]/(auth)/actions", () => ({
  registerAction: vi.fn(),
}));

vi.mock("@/i18n/routing", () => ({
  useRouter: vi.fn(),
}));

describe("RegisterForm", () => {
  const mockPush = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue({ push: mockPush });
  });

  it("should render correctly", () => {
    render(<RegisterForm />);
    expect(screen.getByLabelText(/Email/i)).toBeDefined();
    expect(screen.getByLabelText(/Password/i)).toBeDefined();
    expect(screen.getByLabelText(/Name/i)).toBeDefined();
    expect(screen.getByRole("button", { name: /Register/i })).toBeDefined();
  });

  it("should show validation errors on invalid submit", async () => {
    render(<RegisterForm />);
    fireEvent.click(screen.getByRole("button", { name: /Register/i }));

    await waitFor(() => {
      expect(screen.getByText(/Invalid email address/i)).toBeDefined();
      expect(screen.getByText(/Password must be at least 6 characters/i)).toBeDefined();
    });
    expect(registerAction).not.toHaveBeenCalled();
  });

  it("should call registerAction and redirect on success", async () => {
    (registerAction as any).mockResolvedValue({ success: true, data: { user: { id: "1" } } });
    render(<RegisterForm />);

    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: "password123" } });
    fireEvent.change(screen.getByLabelText(/Name/i), { target: { value: "Test User" } });
    fireEvent.click(screen.getByRole("button", { name: /Register/i }));

    await waitFor(() => {
      expect(registerAction).toHaveBeenCalledWith({ email: "test@example.com", password: "password123", name: "Test User" });
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("should show server validation errors", async () => {
    (registerAction as any).mockResolvedValue({ success: false, error: "Email already exists" });
    render(<RegisterForm />);

    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /Register/i }));

    await waitFor(() => {
      expect(screen.getByText("Email already exists")).toBeDefined();
    });
    expect(mockPush).not.toHaveBeenCalled();
  });
});
