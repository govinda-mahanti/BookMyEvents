
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CreateEvent from "../../admin/CreateEvent";
import { eventAPI } from "../../api/axios";

vi.mock("../../api/axios", () => ({
  eventAPI: {
    create: vi.fn(),
  },
}));

describe("CreateEvent Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () => {
    return render(<CreateEvent onClose={vi.fn()} onCreated={vi.fn()} />);
  };

  const fillEventForm = async (user) => {
    await user.type(screen.getByLabelText(/event name/i), "Tech Conference");
    await user.type(screen.getByLabelText(/description/i), "A technology event");
    await user.type(screen.getByLabelText(/venue/i), "Bengaluru");
    await user.type(screen.getByLabelText(/category/i), "Technology");
    await user.type(screen.getByLabelText(/date/i), "2027-01-15");
    await user.type(screen.getByLabelText(/price/i), "500");
    await user.type(screen.getByLabelText(/total seats/i), "200");
  };

  it("should render the create event form", () => {
    renderComponent();

    expect(screen.getByLabelText(/event name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/venue/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/price/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/total seats/i)).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /create event/i })
    ).toBeInTheDocument();
  });

  it("should allow entering event details", async () => {
    const user = userEvent.setup();

    renderComponent();

    await fillEventForm(user);

    expect(screen.getByLabelText(/event name/i)).toHaveValue(
      "Tech Conference"
    );
    expect(screen.getByLabelText(/venue/i)).toHaveValue("Bengaluru");
    expect(screen.getByLabelText(/category/i)).toHaveValue("Technology");
    expect(screen.getByLabelText(/price/i)).toHaveValue(500);
    expect(screen.getByLabelText(/total seats/i)).toHaveValue(200);
  });

  it("should show validation error when required fields are empty", async () => {
    const user = userEvent.setup();

    renderComponent();

    await user.click(
      screen.getByRole("button", { name: /create event/i })
    );

    expect(
      await screen.findByText(/please fill in all required fields/i)
    ).toBeInTheDocument();

    expect(eventAPI.create).not.toHaveBeenCalled();
  });

  it("should call create event API with valid event data", async () => {
    const user = userEvent.setup();

    eventAPI.create.mockResolvedValue({
      data: {
        message: "Event created successfully",
        event: { _id: "event123", name: "Tech Conference" },
      },
    });

    renderComponent();

    await fillEventForm(user);

    await user.click(
      screen.getByRole("button", { name: /create event/i })
    );

    await waitFor(() => {
      expect(eventAPI.create).toHaveBeenCalledTimes(1);
    });

    const submittedData = eventAPI.create.mock.calls[0][0];

    expect(submittedData).toBeInstanceOf(FormData);
    expect(submittedData.get("name")).toBe("Tech Conference");
    expect(submittedData.get("description")).toBe("A technology event");
    expect(submittedData.get("venue")).toBe("Bengaluru");
    expect(submittedData.get("category")).toBe("Technology");
    expect(submittedData.get("date")).toBe("2027-01-15");
    expect(submittedData.get("price")).toBe("500");
    expect(submittedData.get("totalSeats")).toBe("200");
  });

  it("should show success message after creating an event", async () => {
    const user = userEvent.setup();

    eventAPI.create.mockResolvedValue({
      data: {
        message: "Event created successfully",
        event: { _id: "event123", name: "Tech Conference" },
      },
    });

    renderComponent();

    await fillEventForm(user);

    await user.click(
      screen.getByRole("button", { name: /create event/i })
    );

    expect(
      await screen.findByText(/event created successfully/i)
    ).toBeInTheDocument();
  });

  it("should show API error message when event creation fails", async () => {
    const user = userEvent.setup();

    eventAPI.create.mockRejectedValue({
      response: {
        data: {
          message: "Failed to create event",
        },
      },
    });

    renderComponent();

    await fillEventForm(user);

    await user.click(
      screen.getByRole("button", { name: /create event/i })
    );

    expect(
      await screen.findByText(/failed to create event/i)
    ).toBeInTheDocument();
  });

  it("should disable submit button while creating an event", async () => {
    const user = userEvent.setup();

    let resolveRequest;

    eventAPI.create.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      })
    );

    renderComponent();

    await fillEventForm(user);

    const submitButton = screen.getByRole("button", {
      name: /create event/i,
    });

    await user.click(submitButton);

    expect(
      screen.getByRole("button", { name: /creating/i })
    ).toBeDisabled();

    resolveRequest({
      data: {
        message: "Event created successfully",
        event: { _id: "event123" },
      },
    });

    await waitFor(() => {
      expect(submitButton).not.toBeDisabled();
    });
  });
});
