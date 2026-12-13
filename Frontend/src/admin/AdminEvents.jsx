
import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Plus, X, Loader2 } from "lucide-react";

import { eventAPI, bookingAPI } from "../api/axios";
import CreateEvent from "./CreateEvent";
import EventDetailsCard from "./EventDetailsCard";

const DEFAULT_EVENT_IMAGE =
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&h=300&fit=crop";

const INITIAL_FILTERS = {
  name: "",
  venue: "",
  category: "",
  startDate: "",
  endDate: "",
  minPrice: "",
  maxPrice: "",
};

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Add seats modal state
  const [selectedSeatEvent, setSelectedSeatEvent] = useState(null);
  const [seatsToAdd, setSeatsToAdd] = useState("");
  const [addingSeats, setAddingSeats] = useState(false);
  const [seatError, setSeatError] = useState("");

  // Filter state
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);

  // Fetch events
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await eventAPI.getUpcoming();
      setEvents(response.data.events || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch events"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Automatically apply filters after 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedFilters({ ...filters });
    }, 300);

    return () => clearTimeout(timer);
  }, [filters]);

  // Get unique categories
  const categories = useMemo(() => {
    return [
      ...new Set(
        events.map((event) => event.category).filter(Boolean)
      ),
    ];
  }, [events]);

  // Handle filter changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Reset filters
  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
  };

  // Filter events
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const nameMatch = (event.name || "")
        .toLowerCase()
        .includes(appliedFilters.name.toLowerCase().trim());

      const venueMatch = (event.venue || "")
        .toLowerCase()
        .includes(appliedFilters.venue.toLowerCase().trim());

      const categoryMatch =
        !appliedFilters.category ||
        event.category === appliedFilters.category;

      const eventDate = event.date
        ? new Date(event.date)
        : null;

      const startMatch =
        !appliedFilters.startDate ||
        (eventDate &&
          eventDate >=
            new Date(`${appliedFilters.startDate}T00:00:00`));

      const endMatch =
        !appliedFilters.endDate ||
        (eventDate &&
          eventDate <=
            new Date(`${appliedFilters.endDate}T23:59:59.999`));

      const minPriceMatch =
        appliedFilters.minPrice === "" ||
        Number(event.price) >= Number(appliedFilters.minPrice);

      const maxPriceMatch =
        appliedFilters.maxPrice === "" ||
        Number(event.price) <= Number(appliedFilters.maxPrice);

      return (
        nameMatch &&
        venueMatch &&
        categoryMatch &&
        startMatch &&
        endMatch &&
        minPriceMatch &&
        maxPriceMatch
      );
    });
  }, [events, appliedFilters]);

  // Add newly created event
  const handleCreated = (newEvent) => {
    if (newEvent) {
      setEvents((prev) => [newEvent, ...prev]);
    }

    setShowCreate(false);
  };

  // Update event
  const handleUpdated = (updatedEvent) => {
    setEvents((prev) =>
      prev.map((event) =>
        event._id === updatedEvent._id ? updatedEvent : event
      )
    );

    setSelectedEvent(updatedEvent);
  };

  // Delete event
  const handleDeleted = (eventId) => {
    setEvents((prev) =>
      prev.filter((event) => event._id !== eventId)
    );

    setSelectedEvent(null);
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Get image URL
  const getEventImage = (event) => {
    return (
      event.image?.url ||
      event.imageUrl ||
      (typeof event.image === "string" ? event.image : "") ||
      DEFAULT_EVENT_IMAGE
    );
  };

  // Open Add Seats modal
  const openAddSeats = (event) => {
    setSelectedSeatEvent(event);
    setSeatsToAdd("");
    setSeatError("");
  };

  // Close Add Seats modal
  const closeAddSeats = () => {
    if (addingSeats) return;

    setSelectedSeatEvent(null);
    setSeatsToAdd("");
    setSeatError("");
  };

  // Add seats API
  const handleAddSeats = async (e) => {
    e.preventDefault();

    const seats = Number(seatsToAdd);

    if (!Number.isInteger(seats) || seats <= 0) {
      setSeatError("Please enter a valid number of seats.");
      return;
    }

    if (!selectedSeatEvent) return;

    try {
      setAddingSeats(true);
      setSeatError("");

      const response = await bookingAPI.addSeats(
        selectedSeatEvent._id,
        seats
      );

      // Use the updated event returned by the backend if available
      const returnedEvent =
        response.data?.event ||
        response.data?.updatedEvent ||
        null;

      setEvents((prev) =>
        prev.map((event) => {
          if (event._id !== selectedSeatEvent._id) {
            return event;
          }

          // If backend returns the updated event, use it
          if (returnedEvent) {
            return {
              ...event,
              ...returnedEvent,
            };
          }

          // Otherwise update the seat counts locally
          return {
            ...event,
            totalSeats: Number(event.totalSeats || 0) + seats,
            availableSeats:
              Number(event.availableSeats || 0) + seats,
          };
        })
      );

      setSelectedSeatEvent(null);
      setSeatsToAdd("");

    } catch (err) {
      setSeatError(
        err.response?.data?.message || "Failed to add seats. Please try again."
      );
    } finally {
      setAddingSeats(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF7EE]">

      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#302F2B]">
            Manage Events
          </h1>

          <p className="mt-1 text-sm text-[#817B70]">
            Create, update and manage your events.
          </p>
        </div>

        <button
          onClick={() => setShowCreate(true)}
          className="rounded-lg bg-[#0E9AA7] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#087E89] active:scale-95"
        >
          + Add Event
        </button>
      </div>

      {/* Thin Horizontal Filter Bar */}
      <section className="mb-6 rounded-xl border border-[#EAE3D7] bg-white p-3 shadow-sm">
<div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
          {/* Reset */}
          <button
            type="button"
            onClick={handleReset}
            title="Reset filters"
            aria-label="Reset filters"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#EAE3D7] text-[#625E56] transition hover:border-[#F04E59] hover:bg-red-50 hover:text-[#F04E59]"
          >
            <RotateCcw size={18} />
          </button>

          {/* Event Name */}
          <input
            type="text"
            name="name"
            placeholder="Event name"
            value={filters.name}
            onChange={handleChange}
            className="h-10 w-48 shrink-0 rounded-lg border border-[#EAE3D7] px-3 text-sm outline-none focus:border-[#0E9AA7]"
          />

          {/* Venue */}
          <input
            type="text"
            name="venue"
            placeholder="Venue"
            value={filters.venue}
            onChange={handleChange}
            className="h-10 w-40 shrink-0 rounded-lg border border-[#EAE3D7] px-3 text-sm outline-none focus:border-[#0E9AA7]"
          />

          {/* Category */}
          <select
            name="category"
            value={filters.category}
            onChange={handleChange}
            className="h-10 w-40 shrink-0 rounded-lg border border-[#EAE3D7] bg-white px-3 text-sm outline-none focus:border-[#0E9AA7]"
          >
            <option value="">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          {/* Start Date */}
          <input
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleChange}
            className="h-10 w-40 shrink-0 rounded-lg border border-[#EAE3D7] px-3 text-sm outline-none focus:border-[#0E9AA7]"
          />

          {/* End Date */}
          <input
            type="date"
            name="endDate"
            min={filters.startDate || undefined}
            value={filters.endDate}
            onChange={handleChange}
            className="h-10 w-40 shrink-0 rounded-lg border border-[#EAE3D7] px-3 text-sm outline-none focus:border-[#0E9AA7]"
          />

          {/* Min Price */}
          <input
            type="number"
            name="minPrice"
            min="0"
            placeholder="Min price"
            value={filters.minPrice}
            onChange={handleChange}
            className="h-10 w-32 shrink-0 rounded-lg border border-[#EAE3D7] px-3 text-sm outline-none focus:border-[#0E9AA7]"
          />

          {/* Max Price */}
          <input
            type="number"
            name="maxPrice"
            min="0"
            placeholder="Max price"
            value={filters.maxPrice}
            onChange={handleChange}
            className="h-10 w-32 shrink-0 rounded-lg border border-[#EAE3D7] px-3 text-sm outline-none focus:border-[#0E9AA7]"
          />

        </div>
      </section>

      {/* Event Count */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[#36332E]">
          All Events
        </h2>

        <span className="rounded-full bg-[#DFF2F1] px-3 py-1 text-sm font-semibold text-[#087E89]">
          {filteredEvents.length} Events
        </span>
      </div>

      {/* Event List */}
      <div className="overflow-hidden rounded-xl border border-[#EAE3D7] bg-white shadow-sm">

        {loading ? (
          <div className="p-10 text-center text-[#817B70]">
            Loading events...
          </div>
        ) : error ? (
          <div className="p-10 text-center text-[#F04E59]">
            {error}

            <button
              onClick={fetchEvents}
              className="ml-3 font-semibold underline hover:text-[#C93642]"
            >
              Retry
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-medium text-[#625E56]">
              No events found.
            </p>

            <p className="mt-1 text-sm text-[#A49B8D]">
              Try changing your filters or search keyword.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">

              <thead className="border-b border-[#EAE3D7] bg-[#FBF7EE] text-xs uppercase tracking-wider text-[#817B70]">
                <tr>
                  <th className="px-5 py-4">S.No</th>
                  <th className="px-5 py-4">Event</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Venue</th>
                  <th className="px-5 py-4">Seats</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EBDD]">
                {filteredEvents.map((event, index) => (
                  <tr
                    key={event._id}
                    onClick={() => setSelectedEvent(event)}
                    className="cursor-pointer transition hover:bg-[#FBF7EE]"
                  >
                    <td className="px-5 py-4 text-sm text-[#817B70]">
                      {index + 1}
                    </td>

                    {/* Event Image and Name */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={getEventImage(event)}
                          alt={event.name || "Event"}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_EVENT_IMAGE;
                          }}
                          className="h-12 w-16 rounded-lg border border-[#EAE3D7] object-cover"
                        />

                        <span className="font-semibold text-[#36332E]">
                          {event.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#625E56]">
                      {formatDate(event.date)}
                    </td>

                    <td className="px-5 py-4 text-sm text-[#625E56]">
                      {event.venue}
                    </td>

                    <td className="px-5 py-4 text-sm">
                      <span className="font-semibold text-[#36332E]">
                        {event.availableSeats ?? 0}
                      </span>

                      <span className="text-[#A49B8D]">
                        {" "}/ {event.totalSeats ?? 0}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#36332E]">
                      ₹{event.price}
                    </td>

                    {/* Add Seats Button */}
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openAddSeats(event);
                        }}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-[#0E9AA7] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#087E89]"
                      >
                        <Plus size={14} />
                        Add Seats
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>

      {/* Create Event Popup */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAE3D7] bg-white shadow-2xl">
            <CreateEvent
              onClose={() => setShowCreate(false)}
              onCreated={handleCreated}
            />
          </div>
        </div>
      )}

      {/* Event Details Popup */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl">
            <EventDetailsCard
              event={selectedEvent}
              onClose={() => setSelectedEvent(null)}
              onUpdated={handleUpdated}
              onDeleted={handleDeleted}
            />
          </div>
        </div>
      )}

      {/* Add Seats Popup */}
      {selectedSeatEvent && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#EAE3D7] bg-white p-6 shadow-2xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#302F2B]">
                Add Seats
              </h2>

              <button
                type="button"
                onClick={closeAddSeats}
                disabled={addingSeats}
                className="rounded-lg p-2 text-[#817B70] transition hover:bg-[#FBF7EE] hover:text-[#F04E59] disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mb-4 text-sm text-[#625E56]">
              Add seats to{" "}
              <span className="font-semibold text-[#302F2B]">
                {selectedSeatEvent.name}
              </span>
            </p>

            <div className="mb-5 rounded-xl bg-[#FBF7EE] p-4">
              <div className="flex justify-between text-sm">
                <span className="text-[#817B70]">Available seats</span>
                <span className="font-semibold text-[#302F2B]">
                  {selectedSeatEvent.availableSeats ?? 0}
                </span>
              </div>

              <div className="mt-2 flex justify-between text-sm">
                <span className="text-[#817B70]">Total seats</span>
                <span className="font-semibold text-[#302F2B]">
                  {selectedSeatEvent.totalSeats ?? 0}
                </span>
              </div>
            </div>

            <form onSubmit={handleAddSeats}>
              <label className="mb-2 block text-sm font-semibold text-[#36332E]">
                Number of seats to add
              </label>

              <input
                type="number"
                min="1"
                step="1"
                required
                autoFocus
                value={seatsToAdd}
                onChange={(e) => {
                  setSeatsToAdd(e.target.value);
                  setSeatError("");
                }}
                placeholder="Enter number of seats"
                className="h-12 w-full rounded-xl border border-[#EAE3D7] px-4 text-sm outline-none transition focus:border-[#0E9AA7] focus:ring-2 focus:ring-[#DFF2F1]"
              />

              {seatError && (
                <p className="mt-2 text-sm text-[#F04E59]">
                  {seatError}
                </p>
              )}

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={closeAddSeats}
                  disabled={addingSeats}
                  className="flex-1 rounded-xl border border-[#EAE3D7] px-4 py-3 text-sm font-semibold text-[#625E56] transition hover:bg-[#FBF7EE] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={addingSeats || !seatsToAdd}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0E9AA7] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#087E89] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {addingSeats ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Confirm
                    </>
                  )}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminEvents;