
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

const fillSignupForm = () => {
  fireEvent.change(screen.getByLabelText(/full name/i), {
    target: { value: "Test User" },
  });

  fireEvent.change(screen.getByLabelText(/email address/i), {
    target: { value: "test@example.com" },
  });

  fireEvent.change(screen.getByLabelText(/^password$/i), {
    target: { value: "password123" },
  });

  fireEvent.change(screen.getByLabelText(/confirm password/i), {
    target: { value: "password123" },
  });
};

describe("Signup Page Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render signup form", () => {
    renderSignup();

    expect(
      screen.getByRole("button", { name: /sign up/i })
    ).toBeInTheDocument();
  });

  it("should display name, email and password fields", () => {
    renderSignup();

    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/confirm password/i)
    ).toBeInTheDocument();
  });

  it("should allow entering signup details", () => {
    renderSignup();

    fillSignupForm();

    expect(screen.getByLabelText(/full name/i).value).toBe("Test User");
    expect(screen.getByLabelText(/email address/i).value).toBe(
      "test@example.com"
    );
    expect(screen.getByLabelText(/^password$/i).value).toBe(
      "password123"
    );
    expect(screen.getByLabelText(/confirm password/i).value).toBe(
      "password123"
    );
  });

  it("should call register API with signup details", async () => {
    authAPI.register.mockResolvedValue({
      data: { message: "Registration successful" },
    });

    renderSignup();
    fillSignupForm();

    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

    await waitFor(() => {
      expect(authAPI.register).toHaveBeenCalledWith({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
        role: "user",
      });
    });
  });

  it("should display success message after registration", async () => {
    authAPI.register.mockResolvedValue({
      data: { message: "Registration successful" },
    });

    renderSignup();
    fillSignupForm();

    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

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
    fillSignupForm();

    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

    expect(
      await screen.findByText(/email already exists/i)
    ).toBeInTheDocument();
  });

  it("should show validation error when fields are empty", async () => {
    renderSignup();

    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

    expect(
      await screen.findByText(/please fill in all fields/i)
    ).toBeInTheDocument();

    expect(authAPI.register).not.toHaveBeenCalled();
  });

  it("should show error when passwords do not match", async () => {
    renderSignup();

    fillSignupForm();

    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: "different123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

    expect(
      await screen.findByText(/passwords do not match/i)
    ).toBeInTheDocument();

    expect(authAPI.register).not.toHaveBeenCalled();
  });

  it("should show error when password is shorter than 6 characters", async () => {
    renderSignup();

    fillSignupForm();

    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "123" },
    });

    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: "123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

    expect(
      await screen.findByText(/password must be at least 6 characters/i)
    ).toBeInTheDocument();

    expect(authAPI.register).not.toHaveBeenCalled();
  });
});
