
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useSelector } from "react-redux";

import Navbar from "../../components/Navbar";

vi.mock("react-redux", () => ({
  useSelector: vi.fn(),
}));

const renderNavbar = () => {
  return render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>
  );
};

describe("Navbar Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          isAuthenticated: false,
          user: null,
        },
      })
    );
  });

  // Navbar rendering
  it("should render the navbar", () => {
    renderNavbar();

    expect(screen.getByRole("navigation")).toBeInTheDocument();
  });

  // Logo
  it("should display the logo", () => {
    renderNavbar();

    expect(
      screen.getByRole("link", { name: "Eventify Home" })
    ).toBeInTheDocument();
  });

  // Navigation links
  it("should display Home, Events and About links", () => {
    renderNavbar();

    expect(
      screen.getByRole("link", { name: "Home", exact: true })
    ).toHaveAttribute("href", "/");

    expect(
      screen.getByRole("link", { name: "Events", exact: true })
    ).toHaveAttribute("href", "/events");

    expect(
      screen.getByRole("link", { name: "About", exact: true })
    ).toHaveAttribute("href", "/about");
  });

  // Logged-out user
  it("should display Login and Sign Up when user is not authenticated", () => {
    renderNavbar();

    expect(
      screen.getByRole("link", { name: "Login" })
    ).toHaveAttribute("href", "/login");

    expect(
      screen.getByRole("link", { name: "Sign Up" })
    ).toHaveAttribute("href", "/signup");
  });

  it("should not display profile when user is logged out", () => {
    renderNavbar();

    expect(
      screen.queryByRole("link", { name: /profile/i })
    ).not.toBeInTheDocument();
  });

  // Logged-in user
  it("should display profile instead of Login and Sign Up when authenticated", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          isAuthenticated: true,
          user: {
            name: "Govinda",
            email: "test@example.com",
          },
        },
      })
    );

    renderNavbar();

    expect(
      screen.getByRole("link", { name: "Profile" })
    ).toHaveAttribute("href", "/profile");

    expect(
      screen.queryByRole("link", { name: "Login" })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: "Sign Up" })
    ).not.toBeInTheDocument();
  });
});
