
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  CalendarDays,
  MapPin,
  Ticket,
  Filter,
} from "lucide-react";
import { eventAPI } from "../api/axios";

const initialFilters = {
  name: "",
  venue: "",
  category: "",
  startDate: "",
  endDate: "",
  minPrice: "",
  maxPrice: "",
};

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(initialFilters);

  const categories = [
    "Music",
    "Technology",
    "Business",
    "Sports",
    "Education",
    "Entertainment",
    "Other",
  ];

  const fetchEvents = async (searchFilters = {}) => {
    try {
      setLoading(true);
      setError("");

      const activeFilters = Object.fromEntries(
        Object.entries(searchFilters).filter(
          ([, value]) => value !== ""
        )
      );

      const hasFilters = Object.keys(activeFilters).length > 0;

      const response = hasFilters
        ? await eventAPI.searchEvents(activeFilters)
        : await eventAPI.getUpcoming();

      const eventList =
        response.data?.events ||
        response.data?.data?.events ||
        [];

      setEvents(eventList);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch events"
      );
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents(filters);
  };

  const handleReset = () => {
    setFilters({ ...initialFilters });
    fetchEvents();
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-10 text-center">
          <span className="mb-3 inline-block rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-600">
            Discover Experiences
          </span>

          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Explore Events
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-gray-500">
            Discover exciting events, connect with people, and
            create unforgettable memories.
          </p>
        </div>

        {/* Filters */}
        <section className="mb-10 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex items-center gap-2">
            <Filter className="text-indigo-600" size={20} />

            <h2 className="text-lg font-bold text-gray-900">
              Find Your Event
            </h2>
          </div>

          <form onSubmit={handleSearch}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Search */}
              <div>
                <label
                  htmlFor="eventName"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Search Events
                </label>

                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="eventName"
                    type="text"
                    name="name"
                    value={filters.name}
                    onChange={handleChange}
                    placeholder="Search events..."
                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              {/* Venue */}
<div>
  <label
    htmlFor="venue"
    className="mb-2 block text-sm font-medium text-gray-700"
  >
    Venue
  </label>

  <input
    id="venue"
    type="text"
    name="venue"
    value={filters.venue}
    onChange={handleChange}
    placeholder="Enter venue..."
    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
  />
</div>

              {/* Category */}
              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Category
                </label>

                <select
                  id="category"
                  name="category"
                  value={filters.category}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="">All Categories</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Start Date */}
              <div>
                <label
                  htmlFor="startDate"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Start Date
                </label>

                <input
                  id="startDate"
                  type="date"
                  name="startDate"
                  value={filters.startDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              {/* End Date */}
              <div>
                <label
                  htmlFor="endDate"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  End Date
                </label>

                <input
                  id="endDate"
                  type="date"
                  name="endDate"
                  value={filters.endDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              {/* Minimum Price */}
              <div>
                <label
                  htmlFor="minPrice"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Minimum Price
                </label>

                <input
                  id="minPrice"
                  type="number"
                  min="0"
                  name="minPrice"
                  value={filters.minPrice}
                  onChange={handleChange}
                  placeholder="₹ Minimum"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              {/* Maximum Price */}
              <div>
                <label
                  htmlFor="maxPrice"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Maximum Price
                </label>

                <input
                  id="maxPrice"
                  type="number"
                  min="0"
                  name="maxPrice"
                  value={filters.maxPrice}
                  onChange={handleChange}
                  placeholder="₹ Maximum"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
              >
                Search Events
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                Reset Filters
              </button>
            </div>
          </form>
        </section>

        {/* Events Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              All Events
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Find your next experience.
            </p>
          </div>

          <span className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
            {events.length} Events
          </span>
        </div>

        {/* Loading */}
        {loading && (
          <div
            role="status"
            aria-label="Loading events"
            className="flex justify-center py-20"
          >
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-600"
          >
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && events.length === 0 && (
          <div className="rounded-2xl bg-white px-5 py-20 text-center shadow-sm">
            <Ticket
              size={48}
              className="mx-auto mb-4 text-gray-300"
            />

            <h3 className="text-xl font-bold text-gray-800">
              No Events Found
            </h3>

            <p className="mt-2 text-gray-500">
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={handleReset}
              className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Events Grid */}
        {!loading && !error && events.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => {
              const isAvailable = event.availableSeats > 0;

              return (
                <article
                  key={event._id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Event Image */}
                  <div className="relative flex h-48 items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
                    <Ticket size={55} className="text-white/80" />

                    <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-indigo-600">
                      {event.category}
                    </span>

                    {!isAvailable && (
                      <span className="absolute right-4 top-4 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-600">
                        Sold Out
                      </span>
                    )}
                  </div>

                  {/* Event Details */}
                  <div className="p-5">
                    <h3 className="text-xl font-bold text-gray-900">
                      {event.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                      {event.description}
                    </p>

                    <div className="mt-5 space-y-3 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <CalendarDays
                          size={17}
                          className="text-indigo-600"
                        />
                        {formatDate(event.date)}
                      </div>

                      <div className="flex items-center gap-2">
                        <MapPin
                          size={17}
                          className="text-indigo-600"
                        />
                        {event.venue}
                      </div>

                      <div className="flex items-center gap-2">
                        <Ticket
                          size={17}
                          className="text-indigo-600"
                        />
                        {event.availableSeats} seats available
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">
                      <div>
                        <p className="text-xs text-gray-400">
                          Ticket Price
                        </p>

                        <p className="text-xl font-bold text-indigo-600">
                          ₹{event.price}
                        </p>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Link
                          to={`/events/${event._id}`}
                          className="rounded-lg border border-indigo-200 px-4 py-2 text-center text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
                        >
                          View Details
                        </Link>

                        <Link
                          to={`/events/${event._id}`}
                          aria-disabled={!isAvailable}
                          onClick={(e) => {
                            if (!isAvailable) {
                              e.preventDefault();
                            }
                          }}
                          className={`rounded-lg px-4 py-2 text-center text-sm font-semibold transition ${
                            isAvailable
                              ? "bg-indigo-600 text-white hover:bg-indigo-700"
                              : "cursor-not-allowed bg-gray-200 text-gray-400"
                          }`}
                        >
                          {isAvailable ? "Book Tickets" : "Sold Out"}
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;
