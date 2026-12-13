
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import Home from "../../pages/Home";
import { eventAPI } from "../../api/axios";

vi.mock("../../api/axios", () => ({
  eventAPI: {
    getUpcoming: vi.fn(),
  },
}));

const mockEvents = [
  {
    _id: "event1",
    name: "Tech Conference",
    venue: "Bengaluru",
    category: "Technology",
    date: "2027-01-15",
    image: "tech.jpg",
    price: 500,
    totalSeats: 200,
    availableSeats: 150,
  },
  {
    _id: "event2",
    name: "Music Festival",
    venue: "Mumbai",
    category: "Music",
    date: "2027-02-15",
    image: "music.jpg",
    price: 800,
    totalSeats: 300,
    availableSeats: 250,
  },
];

const renderHome = () => {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  );
};

describe("Home Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    eventAPI.getUpcoming.mockResolvedValue({
      data: {
        success: true,
        events: mockEvents,
      },
    });
  });

  it("should render the Home page", () => {
    renderHome();

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /your next.*event awaits/i,
      })
    ).toBeInTheDocument();
  });

  it("should display the hero section", () => {
    renderHome();

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /your next.*event awaits/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "From concerts to conferences, find and book the best events near you."
      )
    ).toBeInTheDocument();
  });

  it("should display Explore Events button", () => {
    renderHome();

    expect(
      screen.getByRole("link", {
        name: "Explore Events",
        exact: true,
      })
    ).toHaveAttribute("href", "/events");
  });

  it("should display the Categories section", () => {
    renderHome();

    expect(
      screen.getByRole("heading", {
        name: "Browse by Category",
      })
    ).toBeInTheDocument();

    const categories = [
      "Concerts",
      "Theatre",
      "Parties",
      "Conferences",
      "Sports",
      "Gaming",
      "Workshops",
      "& More",
    ];

    categories.forEach((category) => {
      expect(
        screen.getByRole("link", { name: category })
      ).toBeInTheDocument();
    });
  });

  it("should display featured events section", () => {
    renderHome();

    expect(
      screen.getByRole("heading", {
        name: "Featured Events",
      })
    ).toBeInTheDocument();
  });

  it("should fetch upcoming events", async () => {
    renderHome();

    await waitFor(() => {
      expect(eventAPI.getUpcoming).toHaveBeenCalledTimes(1);
    });
  });

  it("should display fetched featured events", async () => {
    renderHome();

    expect(
      await screen.findAllByText("Tech Conference")
    ).not.toHaveLength(0);

    expect(
      await screen.findAllByText("Music Festival")
    ).not.toHaveLength(0);
  });

  it("should display event prices", async () => {
    renderHome();

    expect(
      await screen.findByText("₹500")
    ).toBeInTheDocument();

    expect(
      await screen.findByText("₹800")
    ).toBeInTheDocument();
  });

  it("should display View All button", () => {
    renderHome();

    expect(
      screen.getByRole("link", {
        name: "View All Events",
        exact: true,
      })
    ).toHaveAttribute("href", "/events");
  });

  it("should display empty state when no events are available", async () => {
    eventAPI.getUpcoming.mockResolvedValue({
      data: {
        success: true,
        events: [],
      },
    });

    renderHome();

    expect(
      await screen.findByText("No events yet")
    ).toBeInTheDocument();
  });
});
