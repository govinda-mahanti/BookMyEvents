
import { useEffect, useMemo, useState } from "react";
import { eventAPI } from "../api/axios";
import CreateEvent from "./CreateEvent";
import EventDetailsCard from "./EventDetailsCard";

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Fetch all events
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await eventAPI.getAll();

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

  // Search events
  const filteredEvents = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return events;

    return events.filter((event) =>
      [event.name, event.venue, event.category]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(value))
    );
  }, [events, search]);

  // Add newly created event
  const handleCreated = (newEvent) => {
    if (newEvent) {
      setEvents((prev) => [newEvent, ...prev]);
    }

    setShowCreate(false);
  };

  // Update event in list
  const handleUpdated = (updatedEvent) => {
    setEvents((prev) =>
      prev.map((event) =>
        event._id === updatedEvent._id ? updatedEvent : event
      )
    );

    setSelectedEvent(updatedEvent);
  };

  // Delete event from list
  const handleDeleted = (eventId) => {
    setEvents((prev) =>
      prev.filter((event) => event._id !== eventId)
    );

    setSelectedEvent(null);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Manage Events
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Create, update and manage your events.
          </p>
        </div>

        <button
          onClick={() => setShowCreate(true)}
          className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          + Add Event
        </button>
      </div>

      {/* Search */}
      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <input
          type="text"
          placeholder="Search by event name, venue or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {/* Event Count */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">
          All Events
        </h2>

        <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
          {filteredEvents.length} Events
        </span>
      </div>

      {/* Event List */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading events...
          </div>
        ) : error ? (
          <div className="p-10 text-center text-red-500">
            {error}
            <button
              onClick={fetchEvents}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No events found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="border-b bg-gray-50 text-xs uppercase text-gray-500">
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

              <tbody className="divide-y divide-gray-100">
                {filteredEvents.map((event, index) => (
                  <tr
                    key={event._id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 text-sm text-gray-500">
                      {index + 1}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedEvent(event)}
                        className="flex items-center gap-3 text-left"
                      >
                        <img
                          src={event.image || "/placeholder.png"}
                          alt={event.name}
                          className="h-12 w-16 rounded-lg object-cover"
                        />

                        <span className="font-semibold text-gray-800 hover:text-indigo-600">
                          {event.name}
                        </span>
                      </button>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(event.date)}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {event.venue}
                    </td>

                    <td className="px-5 py-4 text-sm">
                      <span className="font-medium text-gray-800">
                        {event.availableSeats ?? 0}
                      </span>
                      <span className="text-gray-400">
                        {" "}/ {event.totalSeats ?? 0}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-gray-800">
                      ₹{event.price}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedEvent(event)}
                        className="rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
                      >
                        View Details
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
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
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
    </div>
  );
};

export default AdminEvents;
