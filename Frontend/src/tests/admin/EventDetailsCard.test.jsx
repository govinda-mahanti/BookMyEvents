import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import EventDetailsCard from "../../admin/EventDetailsCard";
import { eventAPI } from "../../api/axios";

vi.mock("../../api/axios", () => ({
  eventAPI: {
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("EventDetailsCard Component", () => {
  const mockEvent = {
    _id: "event123",
    name: "Tech Conference",
    description: "A technology conference",
    venue: "Bengaluru",
    category: "Technology",
    date: "2027-01-15T10:00:00.000Z",
    price: 500,
    totalSeats: 200,
    availableSeats: 150,
    image: "https://example.com/event.jpg",
  };

  const onClose = vi.fn();
  const onUpdated = vi.fn();
  const onDeleted = vi.fn();

  const renderComponent = () => {
    return render(
      <EventDetailsCard
        event={mockEvent}
        onClose={onClose}
        onUpdated={onUpdated}
        onDeleted={onDeleted}
      />
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render event details", () => {
    renderComponent();

    expect(screen.getByText("Tech Conference")).toBeInTheDocument();
    expect(screen.getByText("A technology conference")).toBeInTheDocument();
    expect(screen.getByText("Bengaluru")).toBeInTheDocument();
    expect(screen.getByText("Technology")).toBeInTheDocument();
expect(
  screen.getByText((content, element) =>
    element.tagName.toLowerCase() === "p" &&
    element.textContent.trim() === "₹500"
  )
).toBeInTheDocument();    expect(screen.getByText("200")).toBeInTheDocument();
    expect(screen.getByText("150")).toBeInTheDocument();
  });

  it("should display the event image", () => {
    renderComponent();

    const image = screen.getByRole("img");

    expect(image).toHaveAttribute(
      "src",
      "https://example.com/event.jpg"
    );
  });

  it("should display update and delete buttons", () => {
    renderComponent();

    expect(
      screen.getByRole("button", { name: /update/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /delete/i })
    ).toBeInTheDocument();
  });

  it("should close the card when close button is clicked", async () => {
    const user = userEvent.setup();

    renderComponent();

    await user.click(
      screen.getByRole("button", { name: /close/i })
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("should open update form when update button is clicked", async () => {
    const user = userEvent.setup();

    renderComponent();

    await user.click(
      screen.getByRole("button", { name: /update/i })
    );

    expect(screen.getByLabelText(/event name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/venue/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/price/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/total seats/i)).toBeInTheDocument();
  });

  it("should prefill update form with existing event details", async () => {
    const user = userEvent.setup();

    renderComponent();

    await user.click(
      screen.getByRole("button", { name: /update/i })
    );

    expect(screen.getByLabelText(/event name/i)).toHaveValue(
      "Tech Conference"
    );

    expect(screen.getByLabelText(/venue/i)).toHaveValue("Bengaluru");

    expect(screen.getByLabelText(/category/i)).toHaveValue(
      "Technology"
    );

    expect(screen.getByLabelText(/price/i)).toHaveValue(500);

    expect(screen.getByLabelText(/total seats/i)).toHaveValue(200);
  });

  it("should update event details successfully", async () => {
    const user = userEvent.setup();

    eventAPI.update.mockResolvedValue({
      data: {
        event: {
          ...mockEvent,
          name: "Updated Tech Conference",
        },
      },
    });

    renderComponent();

    await user.click(
      screen.getByRole("button", { name: /update/i })
    );

    const nameInput = screen.getByLabelText(/event name/i);

    await user.clear(nameInput);
    await user.type(nameInput, "Updated Tech Conference");

    await user.click(
      screen.getByRole("button", { name: /save changes/i })
    );

    await waitFor(() => {
      expect(eventAPI.update).toHaveBeenCalledTimes(1);
    });

    const [eventId, updatedData] = eventAPI.update.mock.calls[0];

    expect(eventId).toBe("event123");
    expect(updatedData).toBeInstanceOf(FormData);
    expect(updatedData.get("name")).toBe("Updated Tech Conference");

    expect(onUpdated).toHaveBeenCalledTimes(1);
  });

  it("should show an error when update API fails", async () => {
    const user = userEvent.setup();

    eventAPI.update.mockRejectedValue({
      response: {
        data: {
          message: "Failed to update event",
        },
      },
    });

    renderComponent();

    await user.click(
      screen.getByRole("button", { name: /update/i })
    );

    await user.click(
      screen.getByRole("button", { name: /save changes/i })
    );

    expect(
      await screen.findByText(/failed to update event/i)
    ).toBeInTheDocument();
  });

  it("should delete event after confirmation", async () => {
    const user = userEvent.setup();

    const confirmSpy = vi
      .spyOn(window, "confirm")
      .mockReturnValue(true);

    eventAPI.delete.mockResolvedValue({
      data: {
        message: "Event deleted successfully",
      },
    });

    renderComponent();

    await user.click(
      screen.getByRole("button", { name: /delete/i })
    );

    await waitFor(() => {
      expect(eventAPI.delete).toHaveBeenCalledWith("event123");
    });

    expect(confirmSpy).toHaveBeenCalled();
    expect(onDeleted).toHaveBeenCalledTimes(1);

    confirmSpy.mockRestore();
  });

  it("should not delete event when confirmation is cancelled", async () => {
    const user = userEvent.setup();

    const confirmSpy = vi
      .spyOn(window, "confirm")
      .mockReturnValue(false);

    renderComponent();

    await user.click(
      screen.getByRole("button", { name: /delete/i })
    );

    expect(eventAPI.delete).not.toHaveBeenCalled();
    expect(onDeleted).not.toHaveBeenCalled();

    confirmSpy.mockRestore();
  });

  it("should show error when delete API fails", async () => {
    const user = userEvent.setup();

    vi.spyOn(window, "confirm").mockReturnValue(true);

    eventAPI.delete.mockRejectedValue({
      response: {
        data: {
          message: "Failed to delete event",
        },
      },
    });

    renderComponent();

    await user.click(
      screen.getByRole("button", { name: /delete/i })
    );

    expect(
      await screen.findByText(/failed to delete event/i)
    ).toBeInTheDocument();

    vi.restoreAllMocks();
  });
});
