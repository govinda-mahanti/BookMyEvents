
import { describe, it, expect, beforeEach, vi } from "vitest";

import authReducer, {
  setCredentials,
  logout,
} from "../../redux/authSlice";

describe("Auth Slice Tests", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // Initial State
  it("should return the initial state", () => {
    const state = authReducer(undefined, { type: "unknown" });

    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  // Set Credentials
  it("should store user credentials after login", () => {
    const user = {
      _id: "123",
      name: "Test User",
      email: "test@example.com",
      role: "admin",
    };

    const token = "test-jwt-token";

    const state = authReducer(
      undefined,
      setCredentials({ user, token })
    );

    expect(state.user).toEqual(user);
    expect(state.token).toBe(token);
    expect(state.isAuthenticated).toBe(true);
  });

  // Local Storage
  it("should save user and token in localStorage", () => {
    const user = {
      _id: "123",
      name: "Test User",
      email: "test@example.com",
      role: "user",
    };

    const token = "test-jwt-token";

    authReducer(undefined, setCredentials({ user, token }));

    expect(localStorage.getItem("user")).toBe(JSON.stringify(user));
    expect(localStorage.getItem("token")).toBe(token);
  });

  // Admin Role
  it("should store admin role correctly", () => {
    const user = {
      name: "Admin",
      role: "admin",
    };

    const state = authReducer(
      undefined,
      setCredentials({ user, token: "admin-token" })
    );

    expect(state.user.role).toBe("admin");
  });

  // User Role
  it("should store normal user role correctly", () => {
    const user = {
      name: "Normal User",
      role: "user",
    };

    const state = authReducer(
      undefined,
      setCredentials({ user, token: "user-token" })
    );

    expect(state.user.role).toBe("user");
  });

  // Logout
  it("should clear authentication state after logout", () => {
    const loggedInState = {
      user: { name: "Test User", role: "admin" },
      token: "test-token",
      isAuthenticated: true,
    };

    const state = authReducer(loggedInState, logout());

    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  // Clear Local Storage
  it("should remove user and token from localStorage on logout", () => {
    localStorage.setItem("user", JSON.stringify({ name: "Test User" }));
    localStorage.setItem("token", "test-token");

    authReducer(
      {
        user: { name: "Test User" },
        token: "test-token",
        isAuthenticated: true,
      },
      logout()
    );

    expect(localStorage.getItem("user")).toBeNull();
    expect(localStorage.getItem("token")).toBeNull();
  });

  // Unknown Action
  it("should return the current state for unknown actions", () => {
    const initialState = {
      user: null,
      token: null,
      isAuthenticated: false,
    };

    const state = authReducer(initialState, {
      type: "auth/unknown",
    });

    expect(state).toEqual(initialState);
  });
});
