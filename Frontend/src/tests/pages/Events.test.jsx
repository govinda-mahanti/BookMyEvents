
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  waitFor,
  fireEvent,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";

import Events from "../../pages/Events";
import { eventAPI } from "../../api/axios";

vi.mock("../../api/axios", () => ({
  eventAPI: {
    getUpcoming: vi.fn(),
    searchEvents: vi.fn(),
  },
}));

const mockEvents = [
  {
    _id: "event1",
    name: "Tech Conference",
    description: "A conference for developers",
    venue: "Bengaluru",
    category: "Technology",
    date: "2027-01-15T10:00:00.000Z",
    price: 500,
    totalSeats: 100,
    availableSeats: 80,
  },
  {
    _id: "event2",
    name: "Music Festival",
    description: "Live music festival",
    venue: "Mumbai",
    category: "Music",
    date: "2027-02-20T10:00:00.000Z",
    price: 800,
    totalSeats: 200,
    availableSeats: 0,
  },
];

const mockStore = configureStore({
  reducer: {
    auth: (
      state = {
        isAuthenticated: true,
        user: {
          _id: "user123",
          name: "Govinda Mahanti",
          role: "user",
        },
      }
    ) => state,
  },
});

const renderEvents = () =>
  render(
    <Provider store={mockStore}>
      <MemoryRouter>
        <Events />
      </MemoryRouter>
    </Provider>
  );

describe("Events Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    eventAPI.getUpcoming.mockResolvedValue({
      data: {
        success: true,
        events: mockEvents,
      },
    });

    eventAPI.searchEvents.mockResolvedValue({
      data: {
        success: true,
        events: mockEvents,
      },
    });
  });

  it("should render the Events page heading", () => {
    renderEvents();

    expect(
      screen.getByRole("heading", {
        name: /explore events/i,
      })
    ).toBeInTheDocument();
  });

  it("should fetch upcoming events when the page loads", async () => {
    renderEvents();

    await waitFor(() => {
      expect(eventAPI.getUpcoming).toHaveBeenCalledTimes(1);
    });
  });

  it("should display all available events", async () => {
    renderEvents();

    expect(
      await screen.findByText("Tech Conference")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Music Festival")
    ).toBeInTheDocument();
  });

  it("should display event details", async () => {
    renderEvents();

    await screen.findByText("Tech Conference");

    expect(screen.getByText("Bengaluru")).toBeInTheDocument();

    expect(
      screen.getAllByText("Technology").length
    ).toBeGreaterThan(0);

    expect(screen.getByText(/500/)).toBeInTheDocument();
  });

  it("should display a search input", () => {
    renderEvents();

    expect(
      screen.getByPlaceholderText(/search events/i)
    ).toBeInTheDocument();
  });

  it("should search events by name", async () => {
    renderEvents();

    await screen.findByText("Tech Conference");

    fireEvent.change(
      screen.getByPlaceholderText(/search events/i),
      {
        target: { value: "Tech" },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /search events/i,
      })
    );

    await waitFor(() => {
      expect(eventAPI.searchEvents).toHaveBeenCalledWith({
        name: "Tech",
      });
    });
  });

  it("should display category filter", () => {
    renderEvents();

    expect(
      screen.getByLabelText(/category/i)
    ).toBeInTheDocument();
  });

  it("should display venue filter", () => {
    renderEvents();

    expect(
      screen.getByLabelText(/venue/i)
    ).toBeInTheDocument();
  });

  it("should display price filters", () => {
    renderEvents();

    expect(
      screen.getByLabelText(/minimum price|min price/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/maximum price|max price/i)
    ).toBeInTheDocument();
  });

  it("should display an empty state when no events are available", async () => {
    eventAPI.getUpcoming.mockResolvedValue({
      data: {
        success: true,
        events: [],
      },
    });

    renderEvents();

    expect(
      await screen.findByText(/no events found|no events available/i)
    ).toBeInTheDocument();
  });

  it("should display an error when events cannot be fetched", async () => {
    eventAPI.getUpcoming.mockRejectedValue(
      new Error("Failed to fetch events")
    );

    renderEvents();

    expect(
      await screen.findByText(/failed to fetch events/i)
    ).toBeInTheDocument();
  });

it("should disable booking when no seats are available", async () => {
  renderEvents();

  const musicEventHeading = await screen.findByRole("heading", {
    name: "Music Festival",
  });

  const eventCard = musicEventHeading.closest("article");

  expect(eventCard).not.toBeNull();

  const soldOutLink = within(eventCard).getByRole("link", {
    name: /sold out/i,
  });

  expect(soldOutLink).toHaveAttribute("aria-disabled", "true");

  expect(soldOutLink).toHaveClass("cursor-not-allowed");
});
});
