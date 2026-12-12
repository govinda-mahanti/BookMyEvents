
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import Login from "../../pages/Login";
import authReducer from "../../redux/authSlice";
import { authAPI } from "../../api/axios";

vi.mock("../../api/axios", () => ({
  authAPI: {
    login: vi.fn(),
  },
}));

const renderLogin = () => {
  const store = configureStore({
    reducer: {
      auth: authReducer,
    },
  });

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<div>User Home</div>} />
          <Route path="/admin" element={<div>Admin Dashboard</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

  return store;
};

describe("Login Page Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("should render login form", () => {
    renderLogin();

    expect(
      screen.getByRole("button", { name: /login/i })
    ).toBeInTheDocument();
  });

  it("should display email and password fields", () => {
    renderLogin();

    expect(
      screen.getByLabelText(/email/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/password/i)
    ).toBeInTheDocument();
  });

  it("should allow entering email and password", () => {
    renderLogin();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "test@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    expect(screen.getByLabelText(/email/i).value).toBe(
      "test@example.com"
    );

    expect(screen.getByLabelText(/password/i).value).toBe(
      "password123"
    );
  });

  it("should call login API with entered credentials", async () => {
    authAPI.login.mockResolvedValue({
      data: {
        user: {
          name: "Test User",
          email: "test@example.com",
          role: "user",
        },
        token: "test-jwt-token",
      },
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "test@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /login/i })
    );

    await waitFor(() => {
      expect(authAPI.login).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });
    });
  });

  it("should redirect normal user after successful login", async () => {
    authAPI.login.mockResolvedValue({
      data: {
        user: {
          name: "Test User",
          email: "test@example.com",
          role: "user",
        },
        token: "user-token",
      },
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "test@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /login/i })
    );

    expect(await screen.findByText("User Home")).toBeInTheDocument();
  });

  it("should redirect admin after successful login", async () => {
    authAPI.login.mockResolvedValue({
      data: {
        user: {
          name: "Admin",
          email: "admin@example.com",
          role: "admin",
        },
        token: "admin-token",
      },
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "admin@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /login/i })
    );

    expect(
      await screen.findByText("Admin Dashboard")
    ).toBeInTheDocument();
  });

  it("should display error when login API fails", async () => {
    authAPI.login.mockRejectedValue({
      response: {
        data: {
          message: "Invalid email or password",
        },
      },
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "wrong@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "wrongpassword" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /login/i })
    );

    expect(
      await screen.findByText(/invalid email or password/i)
    ).toBeInTheDocument();
  });
});
