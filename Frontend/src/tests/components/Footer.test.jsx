
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import Footer from "../../components/Footer";

const renderFooter = () => {
  return render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>
  );
};

describe("Footer Component", () => {
  it("should render the footer", () => {
    renderFooter();

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

 
it("should display the BookMyEvent logo", () => {
renderFooter();
  const logo = screen.getByRole("link", {
    name: "BookMyEvent Home",
  });

  expect(logo).toBeInTheDocument();
  expect(logo).toHaveAttribute("href", "/");

  expect(screen.getByText("BookMy")).toBeInTheDocument();
  expect(screen.getByText("Event")).toBeInTheDocument();
});


  it("should display navigation links", () => {
    renderFooter();

    expect(
      screen.getByRole("link", { name: "Home", exact: true })
    ).toHaveAttribute("href", "/");

    expect(
      screen.getByRole("link", { name: "Explore Events", exact: true })
    ).toHaveAttribute("href", "/events");

    expect(
      screen.getByRole("link", { name: "About Us", exact: true })
    ).toHaveAttribute("href", "/about");

    expect(
      screen.getByRole("link", { name: "My Bookings", exact: true })
    ).toHaveAttribute("href", "/profile");
  });

  it("should display contact information", () => {
    renderFooter();

    expect(screen.getByText("Contact Us")).toBeInTheDocument();
    expect(screen.getByText("support@BookMyEvents.com")).toBeInTheDocument();
    expect(screen.getByText("+91 12345 67890")).toBeInTheDocument();
    expect(screen.getByText("Bengaluru, India")).toBeInTheDocument();
  });

  it("should display copyright information", () => {
    renderFooter();

    expect(
      screen.getByText(/BookMyEvents\. All rights reserved\./)
    ).toBeInTheDocument();
  });
});
