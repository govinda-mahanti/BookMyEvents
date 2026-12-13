import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  CalendarDays,
  MapPin,
  Ticket,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  X,
  Minus,
  Plus,
  CheckCircle,
  Users,
  IndianRupee,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { eventAPI, bookingAPI } from "../api/axios";

/* ------------------------------------------------------------------ */
/*  THEME                                                              */
/* ------------------------------------------------------------------ */
const C = {
  teal: "#0E9AA7",
  coral: "#F04E59",
  amber: "#F5A623",
  cream: "#FBF7EE",
  card: "#FAEFD2",
  ink: "#211A1D",
};

const initialFilters = {
  name: "",
  venue: "",
  category: "",
  startDate: "",
  endDate: "",
  minPrice: "",
  maxPrice: "",
};

const baseCategories = [
  "Music",
  "Technology",
  "Business",
  "Sports",
  "Education",
  "Entertainment",
  "Other",
];

const categoryColor = (name = "") => {
  const n = name.toLowerCase();
  if (n.includes("music") || n.includes("concert")) return C.teal;
  if (n.includes("theat") || n.includes("drama") || n.includes("entertain"))
    return C.coral;
  if (n.includes("sport")) return C.amber;
  if (n.includes("tech") || n.includes("conf") || n.includes("business"))
    return C.teal;
  if (n.includes("edu")) return C.amber;
  return C.coral;
};

const sameFilters = (a, b) =>
  Object.keys(initialFilters).every((k) => a[k] === b[k]);

/* ------------------------------------------------------------------ */
/*  DECORATIVE PIECES                                                  */
/* ------------------------------------------------------------------ */
const Blob = ({ color, className = "", style }) => (
  <svg
    viewBox="0 0 200 200"
    className={`pointer-events-none absolute ${className}`}
    style={style}
    aria-hidden="true"
  >
    <path
      fill={color}
      d="M44.7,-58.4C57.9,-48.6,68.5,-34.4,72.6,-18.5C76.7,-2.6,74.3,14.9,66.2,28.9C58.1,42.9,44.3,53.4,29.2,60.6C14.1,67.8,-2.3,71.7,-17.8,68.3C-33.3,64.9,-47.9,54.2,-57.6,40.5C-67.3,26.8,-72.1,10.1,-69.7,-5.3C-67.3,-20.7,-57.7,-34.8,-45.3,-44.8C-32.9,-54.8,-17.7,-60.7,-1.2,-59.2C15.3,-57.7,31.5,-68.2,44.7,-58.4Z"
      transform="translate(100 100)"
    />
  </svg>
);

const Ring = ({ color, size = 90, className = "", style }) => (
  <span
    className={`pointer-events-none absolute rounded-full ${className}`}
    style={{
      width: size,
      height: size,
      border: `${Math.round(size / 6)}px solid ${color}`,
      ...style,
    }}
    aria-hidden="true"
  />
);

const Triangle = ({ color, className = "", size = 28 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 30 30"
    className={`pointer-events-none absolute ${className}`}
    aria-hidden="true"
  >
    <path d="M15 3l13 23H2z" fill={color} />
  </svg>
);

const Squiggle = ({ color = C.amber, className = "" }) => (
  <svg
    width="120"
    height="26"
    viewBox="0 0 120 26"
    className={`pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M3 20c18-6 36-10 58-12M10 14c22 4 42 4 64 0M30 22c24-6 50-8 86-6"
      stroke={color}
      strokeWidth="3.5"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);

const filterInput =
  "h-10 shrink-0 rounded-full border border-[#211A1D]/10 bg-[#FBF1D9]/60 px-4 text-sm text-[#211A1D] outline-none transition placeholder:text-[#211A1D]/50 focus:border-[#0E9AA7] focus:ring-4 focus:ring-[#0E9AA7]/15";

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */
const Events = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(initialFilters);

  const [flippedCards, setFlippedCards] = useState({});
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [ticketCount, setTicketCount] = useState(1);

  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

  // Used to ignore responses from older requests that finish late
  const requestIdRef = useRef(0);

  const fetchEvents = async (searchFilters = {}) => {
    const requestId = ++requestIdRef.current;

    try {
      setLoading(true);
      setError("");

      const activeFilters = Object.fromEntries(
        Object.entries(searchFilters).filter(([, value]) => value !== "")
      );

      const response =
        Object.keys(activeFilters).length > 0
          ? await eventAPI.searchEvents(activeFilters)
          : await eventAPI.getUpcoming();

      if (requestId !== requestIdRef.current) return;

      const eventList =
        response.data?.events || response.data?.data?.events || [];

      setEvents(Array.isArray(eventList) ? eventList : []);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(err.response?.data?.message || "Failed to fetch events");
      setEvents([]);
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  };

  // 1) URL -> filters
  // (e.g. /events?category=Music from Home, /events?search=rock from the Navbar)
  const query = searchParams.toString();
  useEffect(() => {
    const next = {
      ...initialFilters,
      name: searchParams.get("search") || "",
      category: searchParams.get("category") || "",
    };
    // Keep the same object if nothing changed, so we don't refetch twice
    setFilters((prev) => (sameFilters(prev, next) ? prev : next));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  // 2) filters -> fetch (debounced; also runs on first load)
  useEffect(() => {
    const timer = setTimeout(() => fetchEvents(filters), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  // Make sure a category coming from the URL still shows in the dropdown
  const categories =
    filters.category && !baseCategories.includes(filters.category)
      ? [...baseCategories, filters.category]
      : baseCategories;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setFilters({ ...initialFilters }); // the filters effect refetches
    if (query) setSearchParams({});
  };

  const toggleFlip = (id) => {
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openBookingModal = (event) => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setSelectedEvent(event);
    setTicketCount(1);
    setBookingError("");
    setBookingSuccess("");
  };

  const closeBookingModal = () => {
    if (bookingLoading) return;

    setSelectedEvent(null);
    setTicketCount(1);
    setBookingError("");
    setBookingSuccess("");
  };

  const handleBooking = async () => {
    if (!selectedEvent) return;

    const available = Number(selectedEvent.availableSeats);

    if (
      !Number.isInteger(ticketCount) ||
      ticketCount < 1 ||
      ticketCount > available
    ) {
      setBookingError("Please select a valid number of tickets.");
      return;
    }

    try {
      setBookingLoading(true);
      setBookingError("");

      const response = await bookingAPI.book(selectedEvent._id, ticketCount);

      setBookingSuccess(
        response.data?.message || "Tickets booked successfully!"
      );

      // Refresh available seats from the backend
      await fetchEvents(filters);
    } catch (err) {
      setBookingError(
        err.response?.data?.message ||
          "Unable to book tickets. Please try again."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  /* ---------- helpers ---------- */
  const formatDate = (date) => {
    if (!date) return "Date unavailable";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const dateParts = (date) => {
    if (!date) return null;
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return null;
    return {
      weekday: d
        .toLocaleDateString("en-IN", { weekday: "short" })
        .toUpperCase(),
      day: String(d.getDate()).padStart(2, "0"),
      month: d.toLocaleDateString("en-IN", { month: "short" }).toUpperCase(),
    };
  };

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  const getImageUrl = (event) => {
    if (typeof event.image === "string") return event.image;
    return event.image?.url || event.imageUrl || "";
  };

  /* ---------------------------------------------------------------- */
  return (
    <div
      className="ev-root relative min-h-screen overflow-hidden"
      style={{ background: C.cream, color: C.ink }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .ev-root { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
        .ev-grain {
          background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .1  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
        }
        .ev-noscroll { scrollbar-width: none; }
        .ev-noscroll::-webkit-scrollbar { display: none; }
      `}</style>

      {/* paper grain */}
      <div
        className="ev-grain pointer-events-none absolute inset-0 z-[5] opacity-[0.07] mix-blend-multiply"
        aria-hidden="true"
      />

      {/* background shapes */}
      <Blob
        color={C.amber}
        className="-left-36 -top-10 h-72 w-72 md:h-80 md:w-80"
      />
      <Blob
        color={C.teal}
        className="-right-28 -top-24 h-64 w-64 opacity-90 md:h-80 md:w-80"
      />
      <Blob
        color={C.coral}
        className="-right-40 top-24 hidden h-64 w-64 md:block"
        style={{ transform: "rotate(40deg)" }}
      />
      <Triangle color={C.teal} className="left-[12%] top-24 hidden md:block" />
      <Ring
        color={C.amber}
        size={46}
        className="right-[18%] top-28 hidden md:block"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 pb-20 pt-12 md:px-8">
        {/* ------------------------- HEADER ------------------------- */}
        <div className="mb-10">
          <span
            className="mb-3 block h-[3px] w-10 rounded-full"
            style={{ background: C.coral }}
          />
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
            Explore <span style={{ color: C.coral }}>Events</span>
          </h1>
          <p className="mt-3 max-w-xl text-lg text-[#211A1D]/75">
            Find something worth leaving the house for, and book it in a few
            taps.
          </p>
          <Squiggle color={C.amber} className="mt-4" />
        </div>

        {/* ----------------------- FILTER BAR ----------------------- */}
        <section
          className="mb-8 rounded-[28px] border border-white/60 p-3 shadow-[0_18px_40px_-24px_rgba(33,26,29,0.35)] backdrop-blur"
          style={{ background: "rgba(255,251,241,0.9)" }}
          aria-label="Filter events"
        >
          {/* Filters apply automatically; the form only stops Enter from reloading the page */}
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="ev-noscroll flex items-center gap-3 overflow-x-auto p-1">
              <button
                type="button"
                onClick={handleReset}
                title="Reset filters"
                aria-label="Reset filters"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#211A1D]/10 transition hover:border-[#F04E59] hover:bg-[#F04E59]/10 hover:text-[#F04E59]"
              >
                <RotateCcw size={17} />
              </button>

              <input
                type="text"
                name="name"
                placeholder="Event name"
                aria-label="Event name"
                value={filters.name}
                onChange={handleChange}
                className={`${filterInput} w-48`}
              />

              <input
                type="text"
                name="venue"
                placeholder="Venue"
                aria-label="Venue"
                value={filters.venue}
                onChange={handleChange}
                className={`${filterInput} w-40`}
              />

              <select
                name="category"
                aria-label="Category"
                value={filters.category}
                onChange={handleChange}
                className={`${filterInput} w-40`}
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <input
                type="date"
                name="startDate"
                aria-label="Start date"
                value={filters.startDate}
                onChange={handleChange}
                className={`${filterInput} w-40`}
              />

              <input
                type="date"
                name="endDate"
                aria-label="End date"
                min={filters.startDate || undefined}
                value={filters.endDate}
                onChange={handleChange}
                className={`${filterInput} w-40`}
              />

              <input
                type="number"
                name="minPrice"
                min="0"
                placeholder="Min price"
                aria-label="Minimum price"
                value={filters.minPrice}
                onChange={handleChange}
                className={`${filterInput} w-32`}
              />

              <input
                type="number"
                name="maxPrice"
                min="0"
                placeholder="Max price"
                aria-label="Maximum price"
                value={filters.maxPrice}
                onChange={handleChange}
                className={`${filterInput} w-32`}
              />
            </div>
          </form>
        </section>

        {/* --------------------- RESULTS HEADER --------------------- */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span
              className="mb-3 block h-[3px] w-10 rounded-full"
              style={{ background: C.teal }}
            />
            <h2 className="text-2xl font-extrabold tracking-tight">
              All events
            </h2>
          </div>

          {!loading && !error && (
            <span
              className="rounded-full px-4 py-2 text-sm font-bold text-white"
              style={{ background: C.teal }}
            >
              {events.length} {events.length === 1 ? "event" : "events"}
            </span>
          )}
        </div>

        {/* ------------------------ LOADING ------------------------ */}
        {loading && (
          <div
            role="status"
            aria-label="Loading events"
            className="flex justify-center py-24"
          >
            <LoaderCircle
              size={42}
              className="animate-spin"
              style={{ color: C.coral }}
            />
          </div>
        )}

        {/* ------------------------- ERROR ------------------------- */}
        {!loading && error && (
          <div
            role="alert"
            className="flex items-center justify-center gap-3 rounded-3xl p-6 text-center font-semibold"
            style={{ background: `${C.coral}22`, color: "#B3262F" }}
          >
            <AlertCircle size={22} />
            {error}
          </div>
        )}

        {/* ---------------------- EMPTY STATE ---------------------- */}
        {!loading && !error && events.length === 0 && (
          <div
            className="rounded-3xl border-2 border-dashed px-5 py-20 text-center"
            style={{ borderColor: `${C.amber}99`, background: C.card }}
          >
            <Ticket size={48} className="mx-auto" style={{ color: C.coral }} />
            <h3 className="mt-4 text-xl font-extrabold">No events found</h3>
            <p className="mt-2 text-[#211A1D]/70">
              Try a different name, date or price range.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-6 rounded-full px-7 py-3 font-bold text-white shadow-md transition hover:-translate-y-0.5"
              style={{ background: C.coral }}
            >
              Clear filters
            </button>
          </div>
        )}

        {/* ----------------------- EVENTS GRID ----------------------- */}
        {!loading && !error && events.length > 0 && (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => {
              const availableSeats = Number(event.availableSeats ?? 0);
              const isAvailable = availableSeats > 0;
              const isFlipped = !!flippedCards[event._id];
              const imageUrl = getImageUrl(event);
              const accent = categoryColor(event.category);
              const parts = dateParts(event.date);

              return (
                <article
                  key={event._id}
                  className="h-[500px]"
                  style={{ perspective: "1200px" }}
                >
                  <div
                    className="relative h-full w-full transition-transform duration-700"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: isFlipped
                        ? "rotateY(180deg)"
                        : "rotateY(0deg)",
                    }}
                  >
                    {/* FRONT */}
                    <div
                      className="absolute inset-0 flex flex-col overflow-hidden rounded-3xl shadow-lg"
                      style={{
                        backfaceVisibility: "hidden",
                        background: C.card,
                      }}
                    >
                      <div className="relative h-56 shrink-0 overflow-hidden">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={event.name}
                            className="h-full w-full object-cover transition duration-500 hover:scale-105"
                          />
                        ) : (
                          <div
                            className="relative flex h-full items-center justify-center overflow-hidden"
                            style={{
                              background: `linear-gradient(135deg, ${accent}, ${C.amber})`,
                            }}
                          >
                            <Ring
                              color={C.cream}
                              size={90}
                              className="-bottom-8 -left-8 opacity-40"
                            />
                            <Ticket size={58} className="text-white" />
                          </div>
                        )}

                        <span
                          className="absolute left-4 top-4 rounded-full px-3.5 py-1 text-xs font-bold text-white shadow"
                          style={{ background: accent }}
                        >
                          {event.category || "Event"}
                        </span>

                        {parts && (
                          <div className="absolute right-4 top-4 flex min-w-[52px] flex-col items-center rounded-lg bg-[#FBF7EE] px-2.5 py-1.5 text-center leading-none shadow">
                            <span className="text-[10px] font-bold text-[#211A1D]/70">
                              {parts.weekday}
                            </span>
                            <span className="mt-0.5 text-xl font-extrabold">
                              {parts.day}
                            </span>
                            <span className="mt-0.5 text-[10px] font-bold text-[#211A1D]/70">
                              {parts.month}
                            </span>
                          </div>
                        )}

                        {!isAvailable && (
                          <span className="absolute bottom-4 left-4 rounded-full bg-[#211A1D] px-3 py-1 text-xs font-bold text-white">
                            Sold out
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleFlip(event._id)}
                          className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-[#FBF7EE]/95 px-3.5 py-1.5 text-xs font-bold shadow transition hover:bg-[#211A1D] hover:text-white"
                        >
                          Details
                          <RotateCcw size={13} />
                        </button>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="line-clamp-1 text-xl font-extrabold">
                          {event.name}
                        </h3>

                        <div className="mt-3 space-y-1.5 text-sm text-[#211A1D]/70">
                          <div className="flex items-center gap-2">
                            <CalendarDays
                              size={16}
                              className="shrink-0"
                              style={{ color: C.teal }}
                            />
                            {formatDate(event.date)}
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin
                              size={16}
                              className="shrink-0"
                              style={{ color: C.coral }}
                            />
                            <span className="line-clamp-1">
                              {event.venue || "Venue to be announced"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users
                              size={16}
                              className="shrink-0"
                              style={{ color: C.amber }}
                            />
                            {isAvailable
                              ? `${availableSeats} seats left`
                              : "No seats left"}
                          </div>
                        </div>

                        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#211A1D]/10 pt-4">
                          <div>
                            <p className="text-xs text-[#211A1D]/55">
                              Ticket price
                            </p>
                            <p className="text-2xl font-extrabold">
                              {formatPrice(event.price)}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={!isAvailable}
                            onClick={() => openBookingModal(event)}
                            className="inline-flex items-center gap-1.5 rounded-full px-5 py-3 text-sm font-bold text-white shadow transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-[#211A1D]/15 disabled:text-[#211A1D]/50 disabled:shadow-none disabled:hover:translate-y-0"
                            style={isAvailable ? { background: C.coral } : {}}
                          >
                            {isAvailable ? "Book tickets" : "Sold out"}
                            {isAvailable && <ArrowRight size={15} />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* BACK */}
                    <div
                      className="absolute inset-0 flex flex-col overflow-hidden rounded-3xl p-6 text-white shadow-xl"
                      style={{
                        backfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                        background: `linear-gradient(160deg, ${C.teal}, #086B75)`,
                      }}
                    >
                      <Ring
                        color={C.amber}
                        size={120}
                        className="-right-12 -top-12 opacity-60"
                      />
                      <Triangle
                        color={C.coral}
                        size={42}
                        className="-bottom-3 -left-3 rotate-12 opacity-80"
                      />

                      <div className="relative flex items-center justify-between">
                        <span className="rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold">
                          {event.category || "Event"}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleFlip(event._id)}
                          aria-label="Back to event card"
                          className="rounded-full bg-white/15 p-2 transition hover:bg-white/30"
                        >
                          <ArrowLeft size={18} />
                        </button>
                      </div>

                      <h3 className="relative mt-5 text-2xl font-extrabold leading-snug">
                        {event.name}
                      </h3>

                      <p className="relative mt-3 max-h-24 overflow-y-auto text-sm leading-6 text-white/90">
                        {event.description || "No description available."}
                      </p>

                      <div className="relative mt-5 space-y-3 border-t border-white/25 pt-4 text-sm">
                        <p className="flex items-center gap-3">
                          <CalendarDays size={17} className="text-[#F5A623]" />
                          {formatDate(event.date)}
                        </p>
                        <p className="flex items-center gap-3">
                          <MapPin size={17} className="text-[#F5A623]" />
                          <span className="line-clamp-1">
                            {event.venue || "Not specified"}
                          </span>
                        </p>
                        <p className="flex items-center gap-3">
                          <Ticket size={17} className="text-[#F5A623]" />
                          {availableSeats} / {event.totalSeats ?? "—"} seats
                          available
                        </p>
                        <p className="flex items-center gap-3">
                          <IndianRupee size={17} className="text-[#F5A623]" />
                          {Number(event.price || 0).toLocaleString("en-IN")}{" "}
                          per ticket
                        </p>
                      </div>

                      <div className="relative mt-auto flex gap-3 pt-4">
                        <button
                          type="button"
                          onClick={() => toggleFlip(event._id)}
                          className="flex-1 rounded-full border border-white/40 px-4 py-3 text-sm font-bold transition hover:bg-white/10"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          disabled={!isAvailable}
                          onClick={() => openBookingModal(event)}
                          className="flex-1 rounded-full px-4 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/60"
                          style={isAvailable ? { background: C.coral } : {}}
                        >
                          {isAvailable ? "Book tickets" : "Sold out"}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* ======================= BOOKING MODAL ======================= */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#211A1D]/60 p-4 backdrop-blur-sm"
          onClick={closeBookingModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-title"
            className="relative w-full max-w-md overflow-hidden rounded-3xl p-6 shadow-2xl"
            style={{ background: C.cream }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* colour bar */}
            <div className="absolute inset-x-0 top-0 flex h-2">
              <span className="flex-1" style={{ background: C.teal }} />
              <span className="flex-1" style={{ background: C.coral }} />
              <span className="flex-1" style={{ background: C.amber }} />
            </div>

            {!bookingSuccess ? (
              <>
                <div className="mb-5 mt-2 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold" style={{ color: C.coral }}>
                      Book your tickets
                    </p>
                    <h2
                      id="booking-title"
                      className="mt-1 text-2xl font-extrabold"
                    >
                      Confirm booking
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={closeBookingModal}
                    disabled={bookingLoading}
                    aria-label="Close booking popup"
                    className="rounded-full bg-[#211A1D]/10 p-2 transition hover:bg-[#211A1D]/20 disabled:opacity-50"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div
                  className="mb-5 overflow-hidden rounded-2xl"
                  style={{ background: C.card }}
                >
                  {getImageUrl(selectedEvent) ? (
                    <img
                      src={getImageUrl(selectedEvent)}
                      alt={selectedEvent.name}
                      className="h-40 w-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-40 items-center justify-center"
                      style={{
                        background: `linear-gradient(135deg, ${categoryColor(
                          selectedEvent.category
                        )}, ${C.amber})`,
                      }}
                    >
                      <Ticket size={50} className="text-white" />
                    </div>
                  )}

                  <div className="p-4">
                    <h3 className="font-extrabold">{selectedEvent.name}</h3>
                    <p className="mt-1 text-sm text-[#211A1D]/70">
                      {formatDate(selectedEvent.date)} · {selectedEvent.venue}
                    </p>
                  </div>
                </div>

                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <p className="font-bold">Select tickets</p>
                    <p className="text-xs text-[#211A1D]/60">
                      {selectedEvent.availableSeats} tickets available
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={ticketCount <= 1 || bookingLoading}
                      onClick={() =>
                        setTicketCount((prev) => Math.max(1, prev - 1))
                      }
                      aria-label="Decrease tickets"
                      className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#211A1D]/20 transition hover:bg-[#211A1D]/5 disabled:opacity-40"
                    >
                      <Minus size={16} />
                    </button>

                    <span className="min-w-6 text-center text-xl font-extrabold">
                      {ticketCount}
                    </span>

                    <button
                      type="button"
                      disabled={
                        ticketCount >= Number(selectedEvent.availableSeats) ||
                        bookingLoading
                      }
                      onClick={() =>
                        setTicketCount((prev) =>
                          Math.min(Number(selectedEvent.availableSeats), prev + 1)
                        )
                      }
                      aria-label="Increase tickets"
                      className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#211A1D]/20 transition hover:bg-[#211A1D]/5 disabled:opacity-40"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                <div
                  className="rounded-2xl p-4 text-white"
                  style={{ background: C.teal }}
                >
                  <div className="flex justify-between text-sm text-white/90">
                    <span>Price per ticket</span>
                    <span>{formatPrice(selectedEvent.price)}</span>
                  </div>
                  <div className="mt-2 flex justify-between text-sm text-white/90">
                    <span>Number of tickets</span>
                    <span>{ticketCount}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-white/30 pt-3">
                    <span className="font-bold">Total amount</span>
                    <span className="text-2xl font-extrabold">
                      {formatPrice(Number(selectedEvent.price) * ticketCount)}
                    </span>
                  </div>
                </div>

                {bookingError && (
                  <p
                    role="alert"
                    className="mt-4 flex items-start gap-2.5 rounded-2xl p-3.5 text-sm font-medium"
                    style={{ background: `${C.coral}22`, color: "#B3262F" }}
                  >
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    {bookingError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={bookingLoading}
                  onClick={handleBooking}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full py-4 font-bold text-white shadow-lg shadow-[#F04E59]/30 transition hover:-translate-y-0.5 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  style={{ background: C.coral }}
                >
                  {bookingLoading ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Booking...
                    </>
                  ) : (
                    <>
                      <Ticket size={18} />
                      {`Confirm & pay ${formatPrice(
                        Number(selectedEvent.price) * ticketCount
                      )}`}
                    </>
                  )}
                </button>

                <p className="mt-3 text-center text-xs text-[#211A1D]/55">
                  Your seats are reserved once the booking succeeds.
                </p>
              </>
            ) : (
              <div className="py-8 pt-10 text-center">
                <CheckCircle
                  size={66}
                  className="mx-auto"
                  style={{ color: C.teal }}
                />

                <h2 className="mt-5 text-2xl font-extrabold">
                  Booking successful!
                </h2>

                <p className="mt-3 text-[#211A1D]/70">{bookingSuccess}</p>

                <p className="mt-2 text-sm text-[#211A1D]/80">
                  {ticketCount} ticket(s) booked for{" "}
                  <strong>{selectedEvent.name}</strong>.
                </p>

                <button
                  type="button"
                  onClick={closeBookingModal}
                  className="mt-7 w-full rounded-full py-3.5 font-bold text-white transition hover:brightness-110"
                  style={{ background: C.teal }}
                >
                  Done
                </button>

                <Link
                  to="/my-bookings"
                  onClick={closeBookingModal}
                  className="mt-4 inline-block text-sm font-bold hover:underline"
                  style={{ color: C.coral }}
                >
                  View my bookings
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;