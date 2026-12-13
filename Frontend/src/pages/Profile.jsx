
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import {
  CalendarDays,
  MapPin,
  Ticket,
  UserRound,
  Mail,
  ShieldCheck,
  LoaderCircle,
  XCircle,
  LogOut,
  IndianRupee,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

import { bookingAPI } from "../api/axios";
import { logout } from "../redux/authSlice";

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

const categoryColor = (name = "") => {
  const n = name.toLowerCase();
  if (n.includes("music") || n.includes("concert")) return C.teal;
  if (n.includes("theat") || n.includes("drama") || n.includes("entertain"))
    return C.coral;
  if (n.includes("sport") || n.includes("edu")) return C.amber;
  if (n.includes("tech") || n.includes("conf") || n.includes("business"))
    return C.teal;
  return C.coral;
};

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

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */
const Profile = () => {
  const { user } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  // Fetch user bookings
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await bookingAPI.getMyBookings();

      const bookingData =
        response.data?.bookings ||
        response.data?.data?.bookings ||
        response.data?.data ||
        [];

      setBookings(Array.isArray(bookingData) ? bookingData : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Cancel booking (confirmation happens in the on-page dialog)
  const handleCancelBooking = async (bookingId) => {
    if (!bookingId) return;

    try {
      setCancellingId(bookingId);
      setError("");

      await bookingAPI.cancelBooking(bookingId);

      setBookings((prev) =>
        prev.filter((booking) => booking._id !== bookingId)
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel booking");
    } finally {
      setCancellingId(null);
    }
  };
  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  const formatDate = (date) => {
    if (!date) return "Date not available";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatPrice = (amount) =>
`₹${Number(amount || 0)}`;
  const getTickets = (booking) =>
    Number(booking.tickets || booking.quantity || 0);

  // Summary numbers count only active (not cancelled) bookings
  const activeBookings = bookings.filter((b) => b.status !== "cancelled");

  const totalBookings = bookings.length;

  const totalTickets = activeBookings.reduce(
    (sum, booking) => sum + getTickets(booking),
    0
  );

  const totalAmount = activeBookings.reduce(
    (sum, booking) =>
      sum + Number(booking.event?.price || 0) * getTickets(booking),
    0
  );

  const initial = (user?.name || "U").trim().charAt(0).toUpperCase();

  const summary = [
    {
      label: "Active bookings",
  value: `${activeBookings.length} Active`,
      icon: Ticket,
      color: C.teal,
    },

    {
      label: "Total tickets",
      value: `${totalTickets} Tickets`,
      icon: UserRound,
      color: C.coral,
    },

    {
      label: "Total spent",
      value: `${formatPrice(totalAmount)}`,
      icon: IndianRupee,
      color: C.amber,
      note: "Excludes cancelled bookings",
    },
  ];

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
      `}</style>

      {/* paper grain */}
      <div
        className="ev-grain pointer-events-none absolute inset-0 z-[5] opacity-[0.07] mix-blend-multiply"
        aria-hidden="true"
      />

      {/* background shapes */}
      <Blob
        color={C.amber}
        className="-left-36 -top-12 h-72 w-72 md:h-80 md:w-80"
      />
      <Blob
        color={C.teal}
        className="-right-28 -top-24 h-64 w-64 opacity-90 md:h-80 md:w-80"
      />
      <Blob
        color={C.coral}
        className="-right-40 top-28 hidden h-64 w-64 md:block"
        style={{ transform: "rotate(40deg)" }}
      />
      <Triangle color={C.teal} className="left-[14%] top-24 hidden md:block" />
      <Ring
        color={C.amber}
        size={46}
        className="right-[20%] top-24 hidden md:block"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-20 pt-12 md:px-8">
        {/* ------------------------- HEADER ------------------------- */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span
              className="mb-3 block h-[3px] w-10 rounded-full"
              style={{ background: C.coral }}
            />
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              My <span style={{ color: C.coral }}>Profile</span>
            </h1>
            <p className="mt-3 text-lg text-[#211A1D]/75">
              Manage your account and see your event bookings.
            </p>
            <Squiggle color={C.amber} className="mt-4" />
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#211A1D] px-6 py-3 font-bold transition hover:bg-[#211A1D] hover:text-white"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

        {/* ------------------- PROFILE INFORMATION ------------------- */}
        <section
          className="relative mb-12 overflow-hidden rounded-[28px] shadow-[0_24px_60px_-28px_rgba(33,26,29,0.4)]"
          style={{ background: "#FFFBF1" }}
        >
          {/* banner */}
          <div
            className="relative h-32 overflow-hidden"
            style={{
              background: `linear-gradient(120deg, ${C.teal}, #086B75)`,
            }}
          >
            <Ring
              color={C.amber}
              size={110}
              className="-right-8 -top-12 opacity-70"
            />
            <Ring
              color={C.coral}
              size={60}
              className="bottom-3 right-32 hidden opacity-80 sm:block"
            />
            <Triangle
              color={C.coral}
              size={46}
              className="-bottom-2 left-[38%] rotate-12 opacity-90"
            />
            <Triangle
              color={C.amber}
              size={26}
              className="left-[55%] top-5 -rotate-12"
            />
            <div className="absolute inset-x-0 bottom-0 flex h-1.5">
              <span className="flex-1" style={{ background: C.amber }} />
              <span className="flex-1" style={{ background: C.coral }} />
              <span className="flex-1" style={{ background: C.amber }} />
            </div>
          </div>

          <div className="px-6 pb-8 sm:px-8">
            <div className="relative z-10 -mt-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div
                  className="flex h-24 w-24 items-center justify-center rounded-3xl border-4 text-4xl font-extrabold text-white shadow-md"
                  style={{ background: C.coral, borderColor: "#FFFBF1" }}
                  aria-hidden="true"
                >
                  {initial}
                </div>

                <div className="pb-2">
                  <h2 className="text-2xl font-extrabold">
                    {user?.name || "User"}
                  </h2>
                  <p className="text-sm font-semibold capitalize text-[#211A1D]/60">
                    {user?.role || "user"}
                  </p>
                </div>
              </div>

              <span
                className="inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-bold"
                style={{ background: `${C.teal}22`, color: "#07707A" }}
              >
                <ShieldCheck size={16} />
                Active account
              </span>
            </div>

            <div className="mt-8 grid gap-4 border-t border-[#211A1D]/10 pt-6 sm:grid-cols-2">
              <div
                className="flex items-center gap-4 rounded-2xl p-4"
                style={{ background: C.card }}
              >
                <div
                  className="rounded-xl p-3 text-white"
                  style={{ background: C.teal }}
                >
                  <UserRound size={20} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#211A1D]/60">Full name</p>
                  <p className="truncate font-bold">
                    {user?.name || "Not available"}
                  </p>
                </div>
              </div>

              <div
                className="flex items-center gap-4 rounded-2xl p-4"
                style={{ background: C.card }}
              >
                <div
                  className="rounded-xl p-3 text-white"
                  style={{ background: C.coral }}
                >
                  <Mail size={20} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#211A1D]/60">Email address</p>
                  <p className="break-all font-bold">
                    {user?.email || "Not available"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ----------------------- BOOKING HISTORY ----------------------- */}
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span
                className="mb-3 block h-[3px] w-10 rounded-full"
                style={{ background: C.teal }}
              />
              <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">
                My bookings
              </h2>
              <p className="mt-1 text-[15px] text-[#211A1D]/70">
                Your event ticket history.
              </p>
            </div>

            <span
              className="rounded-full px-4 py-2 text-sm font-bold text-white"
              style={{ background: C.teal }}
            >
              {totalBookings} {totalBookings === 1 ? "booking" : "bookings"}
            </span>
          </div>

          {/* Summary */}
          {!loading && (
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
              {summary.map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.label}
                    className="relative overflow-hidden rounded-2xl p-5"
                    style={{ background: C.card }}
                  >
                    <span
                      className="absolute -right-5 -top-5 h-16 w-16 rounded-full opacity-25"
                      style={{ background: s.color }}
                    />
                    <div className="relative flex items-center justify-between">
                      <p className="text-sm font-semibold text-[#211A1D]/70">
                        {s.label}
                      </p>
                      <Icon size={22} style={{ color: s.color }} />
                    </div>
                    <h3 className="relative mt-3 text-3xl font-extrabold">
                      {s.value}
                    </h3>
                    {s.note && (
                      <p className="relative mt-1 text-xs text-[#211A1D]/55">
                        {s.note}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-2xl p-4 text-sm font-medium"
              style={{ background: `${C.coral}22`, color: "#B3262F" }}
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {/* Loading / empty / list */}
          {loading ? (
            <div
              role="status"
              aria-label="Loading bookings"
              className="flex justify-center rounded-3xl py-16"
              style={{ background: C.card }}
            >
              <LoaderCircle
                size={38}
                className="animate-spin"
                style={{ color: C.coral }}
              />
            </div>
          ) : bookings.length === 0 ? (
            <div
              className="rounded-3xl border-2 border-dashed px-6 py-16 text-center"
              style={{ borderColor: `${C.amber}99`, background: C.card }}
            >
              <Ticket
                size={48}
                className="mx-auto"
                style={{ color: C.coral }}
              />
              <h3 className="mt-4 text-xl font-extrabold">No bookings yet</h3>
              <p className="mt-2 text-[#211A1D]/70">
                Browse events and book your first tickets.
              </p>
              <Link
                to="/events"
                className="mt-6 inline-flex items-center gap-2 rounded-full px-7 py-3 font-bold text-white shadow-md transition hover:-translate-y-0.5"
                style={{ background: C.coral }}
              >
                Explore events
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {bookings.map((booking) => {
                const event = booking.event || {};
                const isCancelling = cancellingId === booking._id;
                const isCancelled = booking.status === "cancelled";
                const ticketPrice = Number(event.price || 0);
                const ticketCount = getTickets(booking);
                const bookingTotal = ticketPrice * ticketCount;
                const accent = categoryColor(event.category);

                return (
                  <article
                    key={booking._id}
                    className={`relative overflow-hidden rounded-3xl p-5 shadow-md transition hover:shadow-lg sm:p-6 ${isCancelled ? "opacity-75" : ""
                      }`}
                    style={{ background: "#FFFBF1" }}
                  >
                    {/* accent edge */}
                    <span
                      className="absolute inset-y-0 left-0 w-1.5"
                      style={{ background: isCancelled ? "#B8B2A6" : accent }}
                    />

                    <div className="flex flex-col gap-5 pl-2">
                      {/* Event info */}
                      <div className="flex min-w-0 gap-4">
                        <div
                          className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl sm:h-28 sm:w-36"
                          style={{
                            background: `linear-gradient(135deg, ${accent}, ${C.amber})`,
                          }}
                        >
                          {/* icon sits behind the image; it shows if the image is missing or fails to load */}
                          <div className="absolute inset-0 flex items-center justify-center text-white/90">
                            <Ticket size={34} />
                          </div>

                          {event.image?.url && (
                            <img
                              src={event.image.url}
                              alt={event.name || "Event"}
                              className="absolute inset-0 h-full w-full object-cover"
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <span
                            className="inline-block rounded-full px-3 py-1 text-xs font-bold text-white"
                            style={{ background: accent }}
                          >
                            {event.category || "Event"}
                          </span>

                          <h3 className="mt-2 text-lg font-extrabold leading-snug sm:text-xl">
                            {event.name || "Event"}
                          </h3>

                          <div className="mt-3 space-y-1.5 text-sm text-[#211A1D]/70">
                            <p className="flex items-center gap-2">
                              <CalendarDays
                                size={16}
                                className="shrink-0"
                                style={{ color: C.teal }}
                              />
                              {formatDate(event.date)}
                            </p>
                            <p className="flex items-center gap-2">
                              <MapPin
                                size={16}
                                className="shrink-0"
                                style={{ color: C.coral }}
                              />
                              <span className="line-clamp-1">
                                {event.venue || "Venue not available"}
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-[#211A1D]/10" />

                      {/* Booking details */}
                      <div className="flex flex-wrap items-center justify-between gap-5">
                        <div className="grid flex-1 grid-cols-3 gap-3 sm:gap-6">
                          <div>
                            <p className="text-xs text-[#211A1D]/55 sm:text-sm">
                              Price / ticket
                            </p>
                            <p className="mt-1 font-bold">
                              {formatPrice(ticketPrice)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-[#211A1D]/55 sm:text-sm">
                              Tickets
                            </p>
                            <p className="mt-1 font-bold">{ticketCount}</p>
                          </div>
                          <div>
                            <p className="text-xs text-[#211A1D]/55 sm:text-sm">
                              Total amount
                            </p>
                            <p
                              className="mt-1 text-lg font-extrabold"
                              style={{ color: C.coral }}
                            >
                              {formatPrice(bookingTotal)}
                            </p>
                          </div>
                        </div>

                        <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:w-auto sm:flex-col sm:items-end">
                          <span
                            className="rounded-full px-3.5 py-1 text-xs font-bold capitalize"
                            style={
                              isCancelled
                                ? { background: `${C.coral}22`, color: "#B3262F" }
                                : { background: `${C.teal}22`, color: "#07707A" }
                            }
                          >
                            {booking.status || "confirmed"}
                          </span>

                          {!isCancelled && (
                            <button
                              type="button"
                              onClick={() => {
                                if (
                                  window.confirm("Are you sure you want to cancel this booking?")
                                ) {
                                  handleCancelBooking(booking._id);
                                }
                              }}
                              disabled={isCancelling}
                              className="inline-flex items-center gap-2 rounded-full border-2 px-5 py-2 text-sm font-bold transition hover:bg-[#F04E59] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                              style={{ borderColor: C.coral, color: C.coral }}
                            >
                              {isCancelling ? (
                                <LoaderCircle size={15} className="animate-spin" />
                              ) : (
                                <XCircle size={15} />
                              )}
                              {isCancelling ? "Cancelling..." : "Cancel booking"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* {confirmId && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#211A1D]/60 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!cancellingId) setConfirmId(null);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cancel-title"
            className="relative w-full max-w-sm overflow-hidden rounded-3xl p-6 text-center shadow-2xl"
            style={{ background: C.cream }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute inset-x-0 top-0 flex h-2">
              <span className="flex-1" style={{ background: C.teal }} />
              <span className="flex-1" style={{ background: C.coral }} />
              <span className="flex-1" style={{ background: C.amber }} />
            </div>

            <AlertCircle
              size={52}
              className="mx-auto mt-3"
              style={{ color: C.coral }}
            />
            <h2 id="cancel-title" className="mt-4 text-xl font-extrabold">
              Cancel this booking?
            </h2>
            <p className="mt-2 text-sm text-[#211A1D]/70">
              Your tickets will be released and this can't be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmId(null)}
                disabled={Boolean(cancellingId)}
                className="flex-1 rounded-full border-2 border-[#211A1D]/20 px-5 py-3 font-bold transition hover:bg-[#211A1D]/5 disabled:opacity-50"
              >
                Keep booking
              </button>
              <button
                type="button"
onClick={() => {
  if (
    window.confirm("Are you sure you want to cancel this booking?")
  ) {
    handleCancelBooking(booking._id);
  }
}}                disabled={Boolean(cancellingId)}
                className="flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
                style={{ background: C.coral }}
              >
                {cancellingId ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : null}
                {cancellingId ? "Cancelling..." : "Yes, cancel"}
              </button>
            </div>
          </div>
        </div>
      )} */}
    </div>
  );
};

export default Profile;