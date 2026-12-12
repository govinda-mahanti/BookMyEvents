
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import Signup from "../../pages/Signup";
import { authAPI } from "../../api/axios";

vi.mock("../../api/axios", () => ({
  authAPI: {
    register: vi.fn(),
  },
}));

const renderSignup = () => {
  render(
    <MemoryRouter>
      <Signup />
    </MemoryRouter>
  );
};

describe("Signup Page Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render signup form", () => {
    renderSignup();

    expect(
      screen.getByRole("button", { name: /sign up|register/i })
    ).toBeInTheDocument();
  });

  it("should display name, email and password fields", () => {
    renderSignup();

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it("should display role selection", () => {
    renderSignup();

    expect(screen.getByLabelText(/role/i)).toBeInTheDocument();
  });

  it("should allow entering signup details", () => {
    renderSignup();

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Test User" },
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "test@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    expect(screen.getByLabelText(/name/i).value).toBe("Test User");
    expect(screen.getByLabelText(/email/i).value).toBe(
      "test@example.com"
    );
    expect(screen.getByLabelText(/password/i).value).toBe(
      "password123"
    );
  });

  it("should allow selecting admin role", () => {
    renderSignup();

    fireEvent.change(screen.getByLabelText(/role/i), {
      target: { value: "admin" },
    });

    expect(screen.getByLabelText(/role/i).value).toBe("admin");
  });

  it("should call register API with signup details", async () => {
    authAPI.register.mockResolvedValue({
      data: {
        message: "Registration successful",
      },
    });

    renderSignup();

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Test User" },
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "test@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /sign up|register/i })
    );

    await waitFor(() => {
      expect(authAPI.register).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Test User",
          email: "test@example.com",
          password: "password123",
        })
      );
    });
  });

  it("should display success message after registration", async () => {
    authAPI.register.mockResolvedValue({
      data: {
        message: "Registration successful",
      },
    });

    renderSignup();

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Test User" },
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "test@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /sign up|register/i })
    );

    expect(
      await screen.findByText(/registration successful/i)
    ).toBeInTheDocument();
  });

  it("should display error when registration fails", async () => {
    authAPI.register.mockRejectedValue({
      response: {
        data: {
          message: "Email already exists",
        },
      },
    });

    renderSignup();

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Test User" },
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "test@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /sign up|register/i })
    );

    expect(
      await screen.findByText(/email already exists/i)
    ).toBeInTheDocument();
  });
});
