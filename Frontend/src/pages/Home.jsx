import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Ticket,
  Music,
  Drama,
  Wine,
  Trophy,
  Gamepad2,
  Palette,
  Star,
  LoaderCircle,
  X,
  Users,
  IndianRupee,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Play,
  Zap,
  ShieldCheck,
  Heart,
  Headphones,
  Send,
} from "lucide-react";

import { eventAPI, bookingAPI } from "../api/axios";

// Images served from the /public folder
const HERO_ART = "/home.png"; // crowd + stage illustration
const DANCER_ART = "/login.png"; // dancer illustration

/* ------------------------------------------------------------------ */
/*  THEME                                                              */
/* ------------------------------------------------------------------ */
const C = {
  teal: "#0E9AA7",
  coral: "#F04E59",
  amber: "#F5A623",
  cream: "#FBF7EE",
  card: "#FAEFD2", // slightly deeper cream used for tiles / cards
  ink: "#211A1D",
};


const categories = [
  { name: "Concerts", value: "Music", icon: Music, color: C.teal },
  { name: "Theatre", icon: Drama, color: C.coral },
  { name: "Parties", icon: Wine, color: C.amber },
  { name: "Conferences", value: "Technology", icon: CalendarDays, color: C.teal },
  { name: "Sports", icon: Trophy, color: C.amber },
  { name: "Gaming", icon: Gamepad2, color: C.coral },
  { name: "Workshops", icon: Palette, color: C.coral },
  { name: "& More", icon: Star, color: C.amber },
];

const features = [
  { icon: Zap, label: "Instant Booking", color: C.amber },
  { icon: ShieldCheck, label: "Secure & Reliable", color: C.teal },
  { icon: Heart, label: "Personalized Recommendations", color: C.coral },
  { icon: Headphones, label: "24/7 Support", color: C.teal },
];

const testimonials = [
  {
    name: "Priya S.",
    color: C.coral,
    text: "BookMyEvents made it so easy to book my favorite concert. Amazing experience!",
  },
  {
    name: "Rohan M.",
    color: C.teal,
    text: "Super smooth booking and great event recommendations. Highly recommended!",
  },
  {
    name: "Sneha K.",
    color: C.amber,
    text: "Finally a platform for all kinds of events in one place.",
  },
];

const categoryColor = (name = "") => {
  const n = name.toLowerCase();
  if (n.includes("music") || n.includes("concert")) return C.teal;
  if (n.includes("theat") || n.includes("drama")) return C.coral;
  if (n.includes("sport")) return C.amber;
  if (n.includes("tech") || n.includes("conf")) return C.teal;
  return C.coral;
};

/* ------------------------------------------------------------------ */
/*  DECORATIVE GRAPHICS                                                */
/* ------------------------------------------------------------------ */
// Scattered confetti pieces
const confettiPieces = [
  { x: "50%", y: "12%", w: 10, h: 20, c: C.amber, r: 45 },
  { x: "58%", y: "30%", w: 9, h: 18, c: C.coral, r: -35 },
  { x: "66%", y: "8%", w: 8, h: 20, c: C.teal, r: 25 },
  { x: "76%", y: "20%", w: 10, h: 22, c: C.coral, r: 30 },
  { x: "86%", y: "9%", w: 9, h: 18, c: C.amber, r: -50 },
  { x: "93%", y: "26%", w: 8, h: 16, c: C.teal, r: 60 },
  { x: "47%", y: "44%", w: 8, h: 16, c: C.teal, r: -20 },
  { x: "70%", y: "40%", w: 9, h: 18, c: C.amber, r: -15 },
];

const Confetti = ({ className = "" }) => (
  <div
    className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    aria-hidden="true"
  >
    {confettiPieces.map((p, i) => (
      <span
        key={i}
        className="ev-float absolute block"
        style={{
          left: p.x,
          top: p.y,
          width: p.w,
          height: p.h,
          background: p.c,
          transform: `rotate(${p.r}deg)`,
          animationDelay: `${i * 0.35}s`,
        }}
      />
    ))}
  </div>
);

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

const Zigzag = ({ color = C.coral, className = "" }) => (
  <svg
    width="90"
    height="26"
    viewBox="0 0 90 26"
    className={`pointer-events-none absolute ${className}`}
    aria-hidden="true"
  >
    <path
      d="M3 20l10-14 10 14 10-14 10 14 10-14 10 14 10-14 10 14"
      stroke={color}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);

// Wavy cream edge that sits on the bottom of a coloured section
const Wave = ({ fill = C.cream, flip = false, className = "" }) => (
  <svg
    viewBox="0 0 1440 120"
    preserveAspectRatio="none"
    className={`pointer-events-none absolute inset-x-0 h-[70px] w-full md:h-[110px] ${flip ? "top-0 rotate-180" : "bottom-0"
      } ${className}`}
    aria-hidden="true"
  >
    <path
      fill={fill}
      d="M0 70C180 10 340 0 520 40s300 70 480 30 300-60 440-20V120H0z"
    />
  </svg>
);

const SectionHeading = ({ title, subtitle, accent = C.coral, to, toLabel }) => (
  <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
    <div>
      <span
        className="mb-3 block h-[3px] w-10 rounded-full"
        style={{ background: accent }}
      />
      <h2
        className="text-3xl font-extrabold tracking-tight md:text-4xl"
        style={{ color: C.ink }}
      >
        {title}
      </h2>
      <p className="mt-1.5 text-[15px] text-[#211A1D]/70">{subtitle}</p>
    </div>
    {to && (
      <Link
        to={to}
        className="inline-flex items-center gap-2 text-sm font-bold transition hover:gap-3"
        style={{ color: C.ink }}
      >
        {toLabel}
        <ArrowRight size={16} />
      </Link>
    )}
  </div>
);

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */
const Home = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Newsletter
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  // Flip card state
  const [flippedCards, setFlippedCards] = useState({});

  // Booking modal state
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const navigate = useNavigate();


  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await eventAPI.getUpcoming();

      const eventList =
        response.data?.events ||
        response.data?.data?.events ||
        response.data?.data ||
        [];

      setEvents(Array.isArray(eventList) ? eventList.slice(0, 4) : []);
    } catch (error) {
      console.error("Failed to fetch events:", error);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleCard = (eventId) => {
    setFlippedCards((prev) => ({ ...prev, [eventId]: !prev[eventId] }));
  };

  // Open booking modal (FIXED: previously called setTicketCount / setBookingError,
  // which don't exist and crashed the page)
  const openBookingModal = (event) => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setSelectedEvent(event);
    setTickets(1);
    setBookingMessage("");
    setBookingSuccess(false);
  };

  const closeBookingModal = () => {
    if (bookingLoading) return;
    setSelectedEvent(null);
    setTickets(1);
    setBookingMessage("");
    setBookingSuccess(false);
  };

  const handleBooking = async () => {
    if (!selectedEvent) return;

    const token = localStorage.getItem("token");
    if (!token) {
      setBookingMessage("Please login before booking tickets.");
      setBookingSuccess(false);
      return;
    }

    const availableSeats = Number(selectedEvent.availableSeats ?? 0);

    if (
      !Number.isInteger(Number(tickets)) ||
      Number(tickets) < 1 ||
      Number(tickets) > availableSeats
    ) {
      setBookingMessage("Please select a valid number of tickets.");
      setBookingSuccess(false);
      return;
    }

    try {
      setBookingLoading(true);
      setBookingMessage("");

      const response = await bookingAPI.book(selectedEvent._id, Number(tickets));

      setBookingMessage(
        response.data?.message || "Tickets booked successfully!"
      );
      setBookingSuccess(true);

      setEvents((prev) =>
        prev.map((event) =>
          event._id === selectedEvent._id
            ? {
              ...event,
              availableSeats:
                Number(event.availableSeats ?? 0) - Number(tickets),
            }
            : event
        )
      );

      setSelectedEvent((prev) =>
        prev
          ? {
            ...prev,
            availableSeats:
              Number(prev.availableSeats ?? 0) - Number(tickets),
          }
          : null
      );
    } catch (error) {
      console.error("Booking failed:", error);
      setBookingMessage(
        error.response?.data?.message || "Booking failed. Please try again."
      );
      setBookingSuccess(false);
    } finally {
      setBookingLoading(false);
    }
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    // TODO: connect to your newsletter endpoint
    setSubscribed(true);
    setEmail("");
  };

  /* ---------- helpers ---------- */
  const formatDate = (date) => {
    if (!date) return "Date to be announced";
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

  const getImageUrl = (event) => {
    if (typeof event.image === "string") return event.image;
    return event.image?.url || event.imageUrl || "";
  };

  const getAvailableSeats = (event) => Number(event.availableSeats ?? 0);
  const getPrice = (event) => Number(event.price ?? 0);

  /* ---------------------------------------------------------------- */
  return (
    <div
      className="ev-root relative min-h-screen overflow-x-hidden"
      style={{ background: C.cream, color: C.ink }}
    >
      {/* Font + animations + print grain */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .ev-root { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
        @keyframes ev-float { 0%,100% { translate: 0 0; } 50% { translate: 0 -10px; } }
        .ev-float { animation: ev-float 5s ease-in-out infinite; }
        @keyframes ev-spin-slow { to { rotate: 360deg; } }
        .ev-spin-slow { animation: ev-spin-slow 40s linear infinite; }
        .ev-grain {
          background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .1  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
        }
        @media (prefers-reduced-motion: reduce) {
          .ev-float, .ev-spin-slow { animation: none; }
        }
      `}</style>

      {/* paper-grain overlay for the printed look */}
      <div
        className="ev-grain pointer-events-none absolute inset-0 z-[5] opacity-[0.07] mix-blend-multiply"
        aria-hidden="true"
      />

      {/* ============================= HERO ============================= */}
      <section className="relative z-10 overflow-hidden">
        {/* corner shapes (kept at the far edge so they never touch the text) */}
        <Blob
          color={C.amber}
          className="-left-44 top-16 h-72 w-72 opacity-95 md:h-80 md:w-80"
        />
        <Blob
          color={C.coral}
          className="-left-40 top-[21rem] h-56 w-56 md:top-[24rem]"
          style={{ transform: "rotate(40deg)" }}
        />
        <Blob
          color={C.teal}
          className="-bottom-12 -left-28 h-56 w-56 md:h-64 md:w-64"
        />
        <Ring
          color={C.amber}
          size={64}
          className="ev-float left-[46%] top-[58%] hidden md:block"
        />
        <Triangle
          color={C.teal}
          className="ev-float left-[47%] top-20 hidden md:block"
        />
        <Zigzag
          color={C.coral}
          className="bottom-32 left-[40%] hidden md:block"
        />
        <Confetti />

        {/* copy */}
        <div className="relative z-20 mx-auto flex max-w-7xl items-center px-5 pb-6 pt-8 md:min-h-[700px] md:px-8 md:pb-36 md:pt-10">
          <div className="md:max-w-[52%]">
            <p className="flex items-center gap-3 text-[13px] font-bold tracking-[0.28em]">
              DISCOVER
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: C.coral }}
              />
              BOOK
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: C.coral }}
              />
              ENJOY
            </p>

            <h1 className="mt-5 text-[44px] font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-[64px] xl:text-[76px]">
              Your Next
              <span className="block">
                <span style={{ color: C.coral }}>Event</span> Awaits
              </span>
            </h1>

            <p className="mt-6 max-w-md text-lg leading-8 text-[#211A1D]/80">
              From concerts to conferences, find and book the best events near
              you.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/events"
                className="inline-flex items-center gap-3 rounded-full px-7 py-4 font-semibold text-white shadow-lg transition hover:-translate-y-1"
                style={{ background: C.ink }}
              >
                Explore Events
                <ArrowRight size={18} />
              </Link>

              <a
                href="#featured"
                className="group inline-flex items-center gap-3 font-semibold"
              >
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-full border-2 transition group-hover:bg-[#211A1D] group-hover:text-white"
                  style={{ borderColor: C.ink }}
                >
                  <Play size={16} fill="currentColor" />
                </span>
                Watch Video
              </a>
            </div>

            <Squiggle color={C.amber} className="mt-8" />
          </div>
        </div>

        {/* artwork: anchored to the hero's bottom-right; its flat bottom edge
            is tucked under the cream wave and the rays are clipped by the hero */}
        <img
          src={HERO_ART}
          alt="A festival crowd cheering in front of a stage"
          className="relative z-10 -mb-8 block w-full max-w-[520px] object-contain md:absolute md:bottom-0 md:right-0 md:mb-0 md:w-[54vw] md:max-w-[940px] md:translate-y-[7%]"
        />

        <Wave fill={C.cream} className="z-20" />
      </section>

      {/* ========================= CATEGORIES ========================= */}
      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-16 pt-6 md:px-8">
        <SectionHeading
          title="Browse by Category"
          subtitle="Find events that match your vibe"
          to="/events"
          toLabel="View All Categories"
        />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                to={`/events?category=${encodeURIComponent(cat.value || cat.name)}`}
                className="group relative flex flex-col items-center gap-3 overflow-hidden rounded-2xl px-3 py-6 text-center transition hover:-translate-y-1.5 hover:shadow-xl"
                style={{ background: C.card }}
              >
                <span
                  className="absolute -right-5 -top-5 h-14 w-14 rounded-full opacity-20 transition group-hover:scale-150"
                  style={{ background: cat.color }}
                />
                <Icon
                  size={40}
                  strokeWidth={2.2}
                  style={{ color: cat.color }}
                  className="relative transition group-hover:scale-110 group-hover:-rotate-6"
                />
                <span className="relative text-sm font-semibold">
                  {cat.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ======================= FEATURED EVENTS ======================= */}
      <section
        id="featured"
        className="relative z-10 mx-auto max-w-7xl px-5 pb-20 md:px-8"
      >
        <Triangle
          color={C.amber}
          size={34}
          className="ev-float -left-2 top-24 hidden lg:block"
        />
        <Ring
          color={C.teal}
          size={54}
          className="-right-2 top-10 hidden opacity-80 lg:block"
        />

        <SectionHeading
          title="Featured Events"
          subtitle="Don't miss out on these amazing events"
          accent={C.teal}
          to="/events"
          toLabel="View All Events"
        />

        {loading ? (
          <div className="flex justify-center py-20">
            <LoaderCircle
              size={40}
              className="animate-spin"
              style={{ color: C.coral }}
            />
          </div>
        ) : events.length === 0 ? (
          <div
            className="rounded-3xl border-2 border-dashed py-16 text-center"
            style={{ borderColor: `${C.amber}99`, background: C.card }}
          >
            <Ticket size={45} className="mx-auto" style={{ color: C.coral }} />
<h3 className="mt-4 text-xl font-bold">
  No events yet
</h3>
<p className="mt-2 text-[#211A1D]/70">
  New events are added often. Check back soon.
</p>
          </div>
        ) : (
          <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {events.map((event) => {
              const imageUrl = getImageUrl(event);
              const availableSeats = getAvailableSeats(event);
              const isFlipped = Boolean(flippedCards[event._id]);
              const isSoldOut = availableSeats <= 0;
              const accent = categoryColor(event.category);
              const parts = dateParts(event.date);

              return (
                <div
                  key={event._id}
                  className="h-[430px]"
                  style={{ perspective: "1200px" }}
                >
                  <div
                    className="relative h-full w-full transition-transform duration-700"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                    }}
                  >
                    {/* FRONT */}
                    <div
                      className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl shadow-lg"
                      style={{
                        backfaceVisibility: "hidden",
                        background: C.card,
                      }}
                    >
                      <div className="relative h-48 shrink-0 overflow-hidden">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={event.name}
                            className="h-full w-full object-cover transition duration-500 hover:scale-105"
                          />
                        ) : (
                          <div
                            className="relative flex h-full items-center justify-center"
                            style={{
                              background: `linear-gradient(135deg, ${accent}, ${C.amber})`,
                            }}
                          >
                            <Ring
                              color={C.cream}
                              size={80}
                              className="-bottom-6 -left-6 opacity-40"
                            />
                            <Ticket size={54} className="text-white" />
                          </div>
                        )}

                        <span
                          className="absolute left-3 top-3 rounded-full px-3.5 py-1 text-xs font-bold text-white shadow"
                          style={{ background: accent }}
                        >
                          {event.category || "Event"}
                        </span>

                        {parts && (
                          <div className="absolute right-3 top-3 flex min-w-[52px] flex-col items-center rounded-lg bg-[#FBF7EE] px-2.5 py-1.5 text-center leading-none shadow">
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

                        <button
                          type="button"
                          onClick={() => toggleCard(event._id)}
                          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#FBF7EE]/95 px-3 py-1.5 text-xs font-bold shadow transition hover:bg-[#211A1D] hover:text-white"
                        >
                          Details
                          <RotateCcw size={13} />
                        </button>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="line-clamp-2 text-lg font-extrabold leading-snug">
                          {event.name}
                        </h3>

                        <div className="mt-3 space-y-1.5 text-sm text-[#211A1D]/70">
                          <div className="flex items-center gap-2">
                            <MapPin
                              size={15}
                              className="shrink-0"
                              style={{ color: C.coral }}
                            />
                            <span className="line-clamp-1">
                              {event.venue || "Venue to be announced"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users
                              size={15}
                              className="shrink-0"
                              style={{ color: C.teal }}
                            />
                            {isSoldOut
                              ? "No seats left"
                              : `${availableSeats} seats left`}
                          </div>
                        </div>

                        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                          <p className="text-xl font-extrabold">
                            ₹{getPrice(event)}
                          </p>

                          {isSoldOut ? (
                            <button
                              type="button"
                              disabled
                              className="rounded-full bg-[#211A1D]/10 px-5 py-2.5 text-sm font-bold text-[#211A1D]/50"
                            >
                              Sold Out
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openBookingModal(event)}
                              className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow transition hover:-translate-y-0.5"
                              style={{ background: C.coral }}
                            >
                              Book Now
                              <ArrowRight size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* BACK */}
                    <div
                      className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl p-6 text-white shadow-xl"
                      style={{
                        backfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                        background: `linear-gradient(160deg, ${C.teal}, #086B75)`,
                      }}
                    >
                      <Ring
                        color={C.amber}
                        size={110}
                        className="-right-10 -top-10 opacity-60"
                      />
                      <Triangle
                        color={C.coral}
                        size={40}
                        className="-bottom-3 -left-3 rotate-12 opacity-80"
                      />

                      <div className="relative flex items-center justify-between">
                        <span className="rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold">
                          {event.category || "Event"}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleCard(event._id)}
                          className="rounded-full bg-white/15 p-2 transition hover:bg-white/30"
                          aria-label="Flip back to event card"
                        >
                          <RotateCcw size={16} />
                        </button>
                      </div>

                      <h3 aria-hidden="true">
                        {event.name}
                      </h3>

                      <p className="relative mt-3 max-h-24 overflow-y-auto text-sm leading-6 text-white/90">
                        {event.description || "No description available."}
                      </p>

                      <div className="relative mt-4 space-y-2.5 border-t border-white/25 pt-4 text-sm">
                        <p className="flex items-center gap-2.5">
                          <CalendarDays size={16} className="text-[#F5A623]" />
                          {formatDate(event.date)}
                        </p>
                        <p className="flex items-center gap-2.5">
                          <MapPin size={16} className="text-[#F5A623]" />
                          <span className="line-clamp-1">
                            {event.venue || "Not specified"}
                          </span>
                        </p>
                        <p className="flex items-center gap-2.5">
                          <Users size={16} className="text-[#F5A623]" />
                          {availableSeats} seats left
                        </p>
                       <p className="flex items-center gap-2.5">
  <IndianRupee size={16} className="text-[#F5A623]" />
  <span>₹{getPrice(event)} per ticket</span>
</p>
                      </div>

                      <div className="relative mt-auto flex gap-3 pt-4">
                        <button
                          type="button"
                          onClick={() => toggleCard(event._id)}
                          className="flex-1 rounded-full border border-white/40 px-4 py-2.5 text-sm font-bold transition hover:bg-white/10"
                        >
                          Back
                        </button>
                        {isSoldOut ? (
                          <button
                            type="button"
                            disabled
                            className="flex-1 rounded-full bg-white/20 px-4 py-2.5 text-sm font-bold text-white/60"
                          >
                            Sold Out
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openBookingModal(event)}
                            className="flex-1 rounded-full px-4 py-2.5 text-sm font-bold text-white transition hover:-translate-y-0.5"
                            style={{ background: C.coral }}
                          >
                            Book Now
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ======================= WHY CHOOSE BookMyEvents ======================= */}
      <section className="relative z-10 overflow-hidden pb-10 pt-4">
        <Wave fill={C.amber} flip className="opacity-0" />
        <div
          className="relative mx-auto grid max-w-7xl items-center gap-6 px-5 md:grid-cols-2 md:px-8"
        >
          {/* dancer + shapes */}
          <div className="relative mx-auto h-[360px] w-full max-w-[460px] md:h-[440px]">
            <Blob
              color={C.amber}
              className="-left-10 top-4 h-[340px] w-[340px] md:h-[420px] md:w-[420px]"
            />
            <Blob
              color={C.teal}
              className="-bottom-6 left-24 h-56 w-56 md:h-72 md:w-72"
              style={{ transform: "rotate(90deg)" }}
            />
            <Ring
              color={C.coral}
              size={70}
              className="ev-float right-6 top-6"
            />
            <span
              className="absolute right-0 top-28 h-10 w-10 rounded-full"
              style={{ background: C.amber }}
            />
            <img
              src={DANCER_ART}
              alt="A dancer in a striped dress with her arm raised"
              className="absolute inset-x-0 bottom-0 z-10 mx-auto h-full w-auto object-contain"
            />
          </div>

          {/* features */}
          <div className="relative">
            <Squiggle color={C.amber} className="absolute -top-2 right-0" />
            <span
              className="mb-3 block h-[3px] w-10 rounded-full"
              style={{ background: C.coral }}
            />
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
              Why Choose BookMyEvents?
            </h2>
            <p className="mt-1.5 text-[#211A1D]/70">
              Because great events deserve a great platform.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-y-8 sm:grid-cols-4">
              {features.map((f, i) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.label}
                    className={`flex flex-col items-center gap-3 px-3 text-center ${i > 0 ? "sm:border-l sm:border-[#F5A623]/60" : ""
                      }`}
                  >
                    <Icon
                      size={34}
                      strokeWidth={2.3}
                      style={{ color: f.color }}
                      fill={f.icon === Heart || f.icon === Zap ? f.color : "none"}
                    />
                    <span className="text-sm font-semibold leading-snug">
                      {f.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ========================= TESTIMONIALS ========================= */}
      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-16 pt-6 md:px-8">
        <h2 className="mb-6 flex items-center gap-3 text-2xl font-extrabold md:text-3xl">
          <span
            className="h-[3px] w-10 rounded-full"
            style={{ background: C.coral }}
          />
          What Our Users Say
        </h2>

        <div className="grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="relative flex items-start gap-4 overflow-hidden rounded-2xl p-5"
              style={{ background: C.card }}
            >
              <span
                className="absolute -right-4 -top-4 h-14 w-14 rounded-full opacity-20"
                style={{ background: t.color }}
              />
              <span
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-extrabold text-white"
                style={{ background: t.color }}
              >
                {t.name[0]}
              </span>
              <div>
                <blockquote className="text-sm leading-6 text-[#211A1D]/85">
                  “{t.text}”
                </blockquote>
                <figcaption className="mt-3 flex items-center gap-2 text-sm font-bold">
                  — {t.name}
                  <span className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={13}
                        fill={C.amber}
                        style={{ color: C.amber }}
                      />
                    ))}
                  </span>
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
      </section>

      {/* ========================== NEWSLETTER ========================== */}
      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-14 md:px-8">
        <div
          className="relative flex flex-col items-center gap-5 overflow-hidden rounded-[2rem] px-6 py-6 text-white md:flex-row md:px-10"
          style={{ background: C.teal }}
        >
          <Ring
            color={C.amber}
            size={90}
            className="-left-8 -top-10 opacity-60"
          />
          <Triangle
            color={C.coral}
            size={34}
            className="bottom-2 right-[44%] hidden rotate-12 md:block"
          />
          <Zigzag
            color={C.amber}
            className="right-3 top-2 hidden md:block"
          />

          <Send
            size={46}
            className="relative shrink-0 -rotate-12"
            style={{ color: C.amber }}
            fill={C.amber}
          />

          <div className="relative text-center md:text-left">
            <h3 className="text-xl font-extrabold">
              Stay Updated with Latest Events
            </h3>
            <p className="text-sm text-white/85">
              Get event updates, special offers and more directly in your
              inbox.
            </p>
          </div>

          {subscribed ? (
            <p className="relative ml-auto flex items-center gap-2 rounded-full bg-white/15 px-5 py-3 text-sm font-semibold">
              <CheckCircle size={18} /> You're on the list!
            </p>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="relative flex w-full max-w-md items-center gap-2 rounded-full bg-[#FBF7EE] p-1.5 md:ml-auto"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address"
                className="min-w-0 flex-1 bg-transparent px-4 text-sm text-[#211A1D] outline-none placeholder:text-[#211A1D]/50"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
                style={{ background: C.coral }}
              >
                Subscribe
                <ArrowRight size={15} />
              </button>
            </form>
          )}
        </div>
      </section>

      {/* ========================= BOOKING MODAL ========================= */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#211A1D]/60 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeBookingModal();
          }}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-3xl p-6 shadow-2xl"
            style={{ background: C.cream }}
            role="dialog"
            aria-modal="true"
            aria-label={`Book tickets for ${selectedEvent.name}`}
          >
            {/* colour bar */}
            <div className="absolute inset-x-0 top-0 flex h-2">
              <span className="flex-1" style={{ background: C.teal }} />
              <span className="flex-1" style={{ background: C.coral }} />
              <span className="flex-1" style={{ background: C.amber }} />
            </div>

            <div className="mt-2 flex items-start justify-between gap-4">
              <div>
                <p
                  className="text-sm font-bold"
                  style={{ color: C.coral }}
                >
                  Book your tickets
                </p>
                <h2 className="mt-1 text-2xl font-extrabold">
                  {selectedEvent.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeBookingModal}
                disabled={bookingLoading}
                className="rounded-full bg-[#211A1D]/10 p-2 transition hover:bg-[#211A1D]/20 disabled:opacity-50"
                aria-label="Close booking modal"
              >
                <X size={20} />
              </button>
            </div>

            <div
              className="mt-5 space-y-3 rounded-2xl p-4 text-sm"
              style={{ background: C.card }}
            >
              <div className="flex justify-between">
                <span className="text-[#211A1D]/70">Ticket price</span>
                <span className="font-bold">₹{getPrice(selectedEvent)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#211A1D]/70">Available seats</span>
                <span className="font-bold">
                  {getAvailableSeats(selectedEvent)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#211A1D]/70">Event date</span>
                <span className="font-bold">
                  {formatDate(selectedEvent.date)}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="ticketQuantity"
                className="mb-2 block text-sm font-bold"
              >
                Number of tickets
              </label>
              <input
                id="ticketQuantity"
                type="number"
                min="1"
                max={getAvailableSeats(selectedEvent)}
                step="1"
                value={tickets}
                disabled={bookingLoading || bookingSuccess}
                onChange={(e) => {
                  const value = e.target.value;
                  setTickets(value === "" ? "" : Number(value));
                  setBookingMessage("");
                }}
                className="w-full rounded-2xl border-2 border-[#211A1D]/15 bg-white/70 px-4 py-3 text-lg font-bold outline-none transition focus:border-[#0E9AA7] disabled:opacity-60"
              />
              <p className="mt-2 text-xs text-[#211A1D]/60">
                You can book up to {getAvailableSeats(selectedEvent)} tickets.
              </p>
            </div>

            <div
              className="mt-5 flex items-center justify-between rounded-2xl p-4 text-white"
              style={{ background: C.teal }}
            >
              <span className="font-semibold">Total amount</span>
              <span className="flex items-center text-2xl font-extrabold">
                <IndianRupee size={21} />
                {getPrice(selectedEvent) * (Number(tickets) || 0)}
              </span>
            </div>

            {bookingMessage && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-2xl p-4 text-sm font-medium"
                style={{
                  background: bookingSuccess ? `${C.teal}22` : `${C.coral}22`,
                  color: bookingSuccess ? "#07707A" : "#B3262F",
                }}
              >
                {bookingSuccess ? (
                  <CheckCircle size={20} className="shrink-0" />
                ) : (
                  <AlertCircle size={20} className="shrink-0" />
                )}
                <p>{bookingMessage}</p>
              </div>
            )}

            <div className="mt-6 flex gap-3">
              {bookingSuccess ? (
                <button
                  type="button"
                  onClick={closeBookingModal}
                  className="w-full rounded-full px-5 py-3 font-bold text-white transition hover:brightness-110"
                  style={{ background: C.teal }}
                >
                  Done
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={closeBookingModal}
                    disabled={bookingLoading}
                    className="flex-1 rounded-full border-2 border-[#211A1D]/20 px-5 py-3 font-bold transition hover:bg-[#211A1D]/5 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleBooking}
                    disabled={
                      bookingLoading ||
                      getAvailableSeats(selectedEvent) <= 0 ||
                      !Number.isInteger(Number(tickets)) ||
                      Number(tickets) < 1 ||
                      Number(tickets) > getAvailableSeats(selectedEvent)
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 font-bold text-white shadow-md transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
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
                        Confirm booking
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
