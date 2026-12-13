
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

import {
  render,
  screen,
  waitFor,
  fireEvent,
} from "@testing-library/react";

import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";

import Profile from "../../pages/Profile";
import { bookingAPI } from "../../api/axios";

vi.mock("../../api/axios", () => ({
  bookingAPI: {
    getMyBookings: vi.fn(),
    cancelBooking: vi.fn(),
  },
}));

const mockUser = {
  _id: "user123",
  name: "Govinda Mahanti",
  email: "govinda@example.com",
  role: "user",
};

const mockBookings = [
  {
    _id: "booking1",
    event: {
      _id: "event1",
      name: "Tech Conference",
      venue: "Bengaluru",
      date: "2027-01-15T10:00:00.000Z",
      price: 500,
    },
    quantity: 2,
    totalPrice: 1000,
    status: "confirmed",
  },
  {
    _id: "booking2",
    event: {
      _id: "event2",
      name: "Music Festival",
      venue: "Mumbai",
      date: "2027-02-20T10:00:00.000Z",
      price: 800,
    },
    quantity: 1,
    totalPrice: 800,
    status: "confirmed",
  },
];

const createStore = () =>
  configureStore({
    reducer: {
      auth: (
        state = {
          user: mockUser,
          isAuthenticated: true,
        }
      ) => state,
    },
  });

const renderProfile = () =>
  render(
    <Provider store={createStore()}>
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    </Provider>
  );

describe("Profile Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(window, "confirm").mockReturnValue(true);

    bookingAPI.getMyBookings.mockResolvedValue({
      data: {
        success: true,
        bookings: mockBookings,
      },
    });

    bookingAPI.cancelBooking.mockResolvedValue({
      data: {
        success: true,
        message: "Booking cancelled successfully",
      },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // 1. Profile rendering
  it("should render the profile page", async () => {
    renderProfile();

    expect(
      screen.getByRole("heading", {
        name: /my profile/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: mockUser.name,
        exact: true,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText(mockUser.email)
    ).toBeInTheDocument();
  });

  // 2. User details
  it("should display user information", () => {
    renderProfile();

    expect(
      screen.getByRole("heading", {
        name: mockUser.name,
        exact: true,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText(mockUser.email)
    ).toBeInTheDocument();

    expect(
      screen.getByText("user", { exact: true })
    ).toBeInTheDocument();
  });

  // 3. Fetch bookings
  it("should fetch the user's bookings", async () => {
    renderProfile();

    await waitFor(() => {
      expect(
        bookingAPI.getMyBookings
      ).toHaveBeenCalledTimes(1);
    });
  });

  // 4. Display bookings
  it("should display the user's bookings", async () => {
    renderProfile();

    expect(
      await screen.findByText("Tech Conference")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Music Festival")
    ).toBeInTheDocument();
  });

  // 5. Display booking details
  it("should display booking details", async () => {
    renderProfile();

    await screen.findByText("Tech Conference");

    expect(
      screen.getByText("Bengaluru")
    ).toBeInTheDocument();

    expect(
      screen.getByText("2", { exact: true })
    ).toBeInTheDocument();

    expect(
      screen.getByText(/1000/)
    ).toBeInTheDocument();
  });

  // 6. Cancel booking
  it("should cancel a booking when cancel button is clicked", async () => {
    renderProfile();

    await screen.findByText("Tech Conference");

    const cancelButtons = screen.getAllByRole("button", {
      name: /cancel booking/i,
    });

    fireEvent.click(cancelButtons[0]);

    expect(window.confirm).toHaveBeenCalled();

    await waitFor(() => {
      expect(
        bookingAPI.cancelBooking
      ).toHaveBeenCalledWith("booking1");
    });
  });

  // 7. Remove cancelled booking
  it("should remove the cancelled booking from the list", async () => {
    renderProfile();

    await screen.findByText("Tech Conference");

    const cancelButtons = screen.getAllByRole("button", {
      name: /cancel booking/i,
    });

    fireEvent.click(cancelButtons[0]);

    await waitFor(() => {
      expect(
        screen.queryByText("Tech Conference")
      ).not.toBeInTheDocument();
    });

    expect(
      screen.getByText("Music Festival")
    ).toBeInTheDocument();
  });

  // 8. Empty bookings
  it("should display an empty state when the user has no bookings", async () => {
    bookingAPI.getMyBookings.mockResolvedValue({
      data: {
        success: true,
        bookings: [],
      },
    });

    renderProfile();

    expect(
      await screen.findByText(/no bookings|no bookings yet/i)
    ).toBeInTheDocument();
  });

  // 9. API error
  it("should display an error when bookings cannot be fetched", async () => {
    bookingAPI.getMyBookings.mockRejectedValue({
      response: {
        data: {
          message: "Failed to fetch bookings",
        },
      },
    });

    renderProfile();

    expect(
      await screen.findByText(/failed to fetch bookings/i)
    ).toBeInTheDocument();
  });
});
