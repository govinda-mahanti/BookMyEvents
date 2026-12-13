import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  waitFor,
  fireEvent,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Events from "../../pages/Events";
import { eventAPI } from "../../api/axios";

vi.mock("../../api/axios", () => ({
  eventAPI: {
    getUpcoming: vi.fn(),
    searchEvents: vi.fn(),
  },
  bookingAPI: {
    book: vi.fn(),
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

const renderEvents = () =>
  render(
    <MemoryRouter>
      <Events />
    </MemoryRouter>
  );

const mockSuccessfulEvents = () => {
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
};

describe("Events Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSuccessfulEvents();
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

    await waitFor(
      () => {
        expect(eventAPI.getUpcoming).toHaveBeenCalledTimes(1);
      },
      { timeout: 2000 }
    );
  });

  it("should display all available events", async () => {
    renderEvents();

    const techHeadings = await screen.findAllByRole("heading", {
      name: "Tech Conference",
    });

    const musicHeadings = await screen.findAllByRole("heading", {
      name: "Music Festival",
    });

    expect(techHeadings.length).toBeGreaterThan(0);
    expect(musicHeadings.length).toBeGreaterThan(0);
  });

  it("should display event details", async () => {
    renderEvents();

    const techHeadings = await screen.findAllByRole("heading", {
      name: "Tech Conference",
    });

    const eventCard = techHeadings[0].closest("article");

    expect(eventCard).not.toBeNull();

expect(within(eventCard).getAllByText("Bengaluru").length).toBeGreaterThan(0);
   expect(
  within(eventCard).getAllByText("Technology")
).toHaveLength(2);;

expect(within(eventCard).getAllByText(/500/)).toHaveLength(2);  });

  it("should display the event name search input", () => {
    renderEvents();

    expect(
      screen.getByRole("textbox", {
        name: /event name/i,
      })
    ).toBeInTheDocument();
  });

  it("should search events by name automatically", async () => {
    renderEvents();

    const searchInput = screen.getByRole("textbox", {
      name: /event name/i,
    });

    fireEvent.change(searchInput, {
      target: { value: "Tech" },
    });

    await waitFor(
      () => {
        expect(eventAPI.searchEvents).toHaveBeenCalledWith({
          name: "Tech",
        });
      },
      { timeout: 2500 }
    );
  });

  it("should display category filter", () => {
    renderEvents();

    expect(
      screen.getByRole("combobox", {
        name: /category/i,
      })
    ).toBeInTheDocument();
  });

  it("should display venue filter", () => {
    renderEvents();

    expect(
      screen.getByRole("textbox", {
        name: /venue/i,
      })
    ).toBeInTheDocument();
  });

  it("should display price filters", () => {
    renderEvents();

    expect(
      screen.getByRole("spinbutton", {
        name: /minimum price/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("spinbutton", {
        name: /maximum price/i,
      })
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
      await screen.findByText("No events found")
    ).toBeInTheDocument();
  });

  it("should display an error when events cannot be fetched", async () => {
    eventAPI.getUpcoming.mockRejectedValue(
      new Error("Failed to fetch events")
    );

    renderEvents();

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Failed to fetch events");
  });

  it("should disable booking when no seats are available", async () => {
    renderEvents();

    const musicHeadings = await screen.findAllByRole("heading", {
      name: "Music Festival",
    });

    const eventCard = musicHeadings[0].closest("article");

    expect(eventCard).not.toBeNull();

    const soldOutButtons = within(eventCard).getAllByRole("button", {
      name: /sold out/i,
    });

    expect(soldOutButtons.length).toBeGreaterThan(0);

    soldOutButtons.forEach((button) => {
      expect(button).toBeDisabled();
    });
  });

  it("should reset filters when reset button is clicked", async () => {
    renderEvents();

    const nameInput = screen.getByRole("textbox", {
      name: /event name/i,
    });

    fireEvent.change(nameInput, {
      target: { value: "Tech" },
    });

    expect(nameInput).toHaveValue("Tech");

    fireEvent.click(
      screen.getByRole("button", {
        name: /reset filters/i,
      })
    );

    expect(nameInput).toHaveValue("");

    await waitFor(
      () => {
        expect(eventAPI.getUpcoming).toHaveBeenCalled();
      },
      { timeout: 2000 }
    );
  });
});