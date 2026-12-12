
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";

import AdminEvents from "../../admin/AdminEvents";
import { eventAPI } from "../../api/axios";

// ============================================
// MOCK API
// ============================================

vi.mock("../../api/axios", () => ({
  eventAPI: {
    getAll: vi.fn(),
    getUpcoming: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

// ============================================
// MOCK CREATE EVENT COMPONENT
// ============================================

vi.mock("../../admin/CreateEvent", () => ({
  default: ({ onClose, onCreated }) => (
    <div data-testid="create-event-modal">
      <h2>Create Event</h2>

      <button onClick={onClose}>
        Close Create
      </button>

      <button
        onClick={() =>
          onCreated({
            _id: "event3",
            name: "New Event",
            description: "New test event",
            venue: "Delhi",
            category: "Technology",
            date: "2027-03-15",
            image: "new-image.jpg",
            price: 600,
            totalSeats: 100,
            availableSeats: 100,
          })
        }
      >
        Mock Create
      </button>
    </div>
  ),
}));

// ============================================
// MOCK EVENT DETAILS COMPONENT
// ============================================

vi.mock("../../admin/EventDetailsCard", () => ({
  default: ({
    event,
    onClose,
    onUpdated,
    onDeleted,
  }) => (
    <div data-testid="event-details-modal">
      <h2>{event.name} Details</h2>

      <button onClick={onClose}>
        Close Details
      </button>

      <button
        onClick={() =>
          onUpdated({
            ...event,
            name: "Updated Event",
          })
        }
      >
        Mock Update
      </button>

      <button
        onClick={() => onDeleted(event._id)}
      >
        Mock Delete
      </button>
    </div>
  ),
}));

// ============================================
// MOCK EVENTS
// ============================================

const mockEvents = [
  {
    _id: "event1",
    name: "Tech Conference",
    description: "Technology conference",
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
    description: "Music festival",
    venue: "Mumbai",
    category: "Music",
    date: "2027-02-15",
    image: "music.jpg",
    price: 800,
    totalSeats: 300,
    availableSeats: 250,
  },
];

// ============================================
// ADMIN EVENTS TESTS
// ============================================

describe("AdminEvents Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    eventAPI.getAll.mockResolvedValue({
      data: {
        events: [...mockEvents],
      },
    });

    eventAPI.getUpcoming.mockResolvedValue({
      data: {
        events: [...mockEvents],
      },
    });
  });

  // ==========================================
  // 1. RENDER PAGE
  // ==========================================

  it("renders AdminEvents heading", () => {
    render(<AdminEvents />);

    expect(
      screen.getByText("Manage Events")
    ).toBeInTheDocument();
  });

  // ==========================================
  // 2. FETCH EVENTS
  // ==========================================

  it("fetches events from API", async () => {
    render(<AdminEvents />);

    await waitFor(() => {
      expect(eventAPI.getAll).toHaveBeenCalledTimes(1);
    });
  });

  // ==========================================
  // 3. DISPLAY EVENTS
  // ==========================================

  it("displays all events", async () => {
    render(<AdminEvents />);

    expect(
      await screen.findByText("Tech Conference")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Music Festival")
    ).toBeInTheDocument();
  });

  // ==========================================
  // 4. DISPLAY VENUES
  // ==========================================

  it("displays event venues", async () => {
    render(<AdminEvents />);

    expect(
      await screen.findByText("Bengaluru")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Mumbai")
    ).toBeInTheDocument();
  });

  // ==========================================
  // 5. DISPLAY EVENT IMAGES
  // ==========================================

  it("displays event images", async () => {
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    expect(
      screen.getByAltText("Tech Conference")
    ).toHaveAttribute("src", "tech.jpg");

    expect(
      screen.getByAltText("Music Festival")
    ).toHaveAttribute("src", "music.jpg");
  });

  // ==========================================
  // 6. OPEN CREATE EVENT POPUP
  // ==========================================

  it("opens CreateEvent popup", async () => {
    render(<AdminEvents />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /add event/i,
      })
    );

    expect(
      screen.getByTestId("create-event-modal")
    ).toBeInTheDocument();
  });

  // ==========================================
  // 7. CLOSE CREATE EVENT POPUP
  // ==========================================

  it("closes CreateEvent popup", () => {
    render(<AdminEvents />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /add event/i,
      })
    );

    expect(
      screen.getByTestId("create-event-modal")
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: /close create/i,
      })
    );

    expect(
      screen.queryByTestId("create-event-modal")
    ).not.toBeInTheDocument();
  });

  // ==========================================
  // 8. ADD NEW EVENT
  // ==========================================

  it("adds a newly created event to the list", async () => {
    render(<AdminEvents />);

    // Wait for initial events
    expect(
      await screen.findByText("Tech Conference")
    ).toBeInTheDocument();

    // Initially there are 2 events
    expect(
      screen.getByText("2 Events")
    ).toBeInTheDocument();

    // Open create popup
    fireEvent.click(
      screen.getByRole("button", {
        name: /add event/i,
      })
    );

    // Trigger onCreated callback
    fireEvent.click(
      screen.getByRole("button", {
        name: /mock create/i,
      })
    );

    // Verify popup closes
    await waitFor(() => {
      expect(
        screen.queryByTestId("create-event-modal")
      ).not.toBeInTheDocument();
    });

    // Verify new event appears
    expect(
      screen.getByText("New Event")
    ).toBeInTheDocument();

    // Verify event count becomes 3
    expect(
      screen.getByText("3 Events")
    ).toBeInTheDocument();
  });

  // ==========================================
  // 9. OPEN EVENT DETAILS
  // ==========================================

  it("opens event details popup", async () => {
    render(<AdminEvents />);

    fireEvent.click(
      await screen.findByText("Tech Conference")
    );

    expect(
      screen.getByTestId("event-details-modal")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Tech Conference Details")
    ).toBeInTheDocument();
  });

  // ==========================================
  // 10. CLOSE EVENT DETAILS
  // ==========================================

  it("closes event details popup", async () => {
    render(<AdminEvents />);

    fireEvent.click(
      await screen.findByText("Tech Conference")
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /close details/i,
      })
    );

    expect(
      screen.queryByTestId("event-details-modal")
    ).not.toBeInTheDocument();
  });

  // ==========================================
  // 11. UPDATE EVENT
  // ==========================================

  it("updates an event in the list", async () => {
    render(<AdminEvents />);

    fireEvent.click(
      await screen.findByText("Tech Conference")
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /mock update/i,
      })
    );

    // Verify updated event name
    expect(
      await screen.findByText("Updated Event")
    ).toBeInTheDocument();

    // Verify old name is no longer displayed in table
    expect(
      screen.queryByText("Tech Conference")
    ).not.toBeInTheDocument();
  });

  // ==========================================
  // 12. DELETE EVENT
  // ==========================================

  it("deletes an event from the list", async () => {
    render(<AdminEvents />);

    fireEvent.click(
      await screen.findByText("Tech Conference")
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /mock delete/i,
      })
    );

    // Verify deleted event disappears
    await waitFor(() => {
      expect(
        screen.queryByText("Tech Conference")
      ).not.toBeInTheDocument();
    });

    // Verify remaining event exists
    expect(
      screen.getByText("Music Festival")
    ).toBeInTheDocument();

    // Verify event count
    expect(
      screen.getByText("1 Events")
    ).toBeInTheDocument();
  });

  // ==========================================
  // 13. SEARCH EVENTS
  // ==========================================

  it("filters events using search", async () => {
    render(<AdminEvents />);

    await screen.findByText("Tech Conference");

    const searchInput = screen.getByPlaceholderText(
      "Search by event name, venue or category..."
    );

    fireEvent.change(searchInput, {
      target: {
        value: "Music",
      },
    });

    expect(
      screen.getByText("Music Festival")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Tech Conference")
    ).not.toBeInTheDocument();
  });
});
