
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Ticket,
  Music,
  Laptop,
  BriefcaseBusiness,
  Trophy,
  LoaderCircle,
} from "lucide-react";

import { eventAPI } from "../api/axios";

const categories = [
  { name: "Music", icon: Music, color: "bg-pink-100 text-pink-600" },
  { name: "Technology", icon: Laptop, color: "bg-blue-100 text-blue-600" },
  {
    name: "Business",
    icon: BriefcaseBusiness,
    color: "bg-amber-100 text-amber-600",
  },
  { name: "Sports", icon: Trophy, color: "bg-green-100 text-green-600" },
];

const Home = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFeaturedEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await eventAPI.getUpcoming();

        const eventData =
          response.data?.events ||
          response.data?.data?.events ||
          [];

        setEvents(eventData.slice(0, 3));
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load featured events."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedEvents();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Date not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="bg-gray-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-700">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-purple-300/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:px-10 md:py-32">
          <div className="text-white">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium">
              <Ticket size={16} />
              Discover experiences around you
            </span>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight md:text-6xl">
              Discover Events.
              <span className="block text-indigo-200">
                Create Memories.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-indigo-100">
              Find exciting events, explore new experiences, and book your
              tickets easily with Eventify.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/events"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-indigo-700 shadow-lg transition hover:-translate-y-1 hover:bg-indigo-50"
              >
                Explore Events
                <ArrowRight size={18} />
              </Link>

              <a
                href="#categories"
                className="rounded-xl border border-white/40 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10"
              >
                Explore Categories
              </a>
            </div>
          </div>

          <div className="hidden md:flex md:justify-end">
            <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-sm">
              <div className="rounded-2xl bg-white p-6 text-gray-800">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                    Your next experience
                  </span>
                  <CalendarDays className="text-indigo-600" />
                </div>

                <div className="my-8 flex h-44 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-200 to-purple-200">
                  <Ticket size={76} className="text-indigo-700" />
                </div>

                <h2 className="text-2xl font-bold">Something exciting awaits!</h2>
                <p className="mt-2 text-sm text-gray-500">
                  Discover events that match your interests.
                </p>

                <Link
                  to="/events"
                  className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700"
                >
                  Find Your Event <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="mx-auto max-w-7xl px-6 py-20 md:px-10">
        <div className="mb-10 text-center">
          <p className="font-semibold uppercase tracking-wider text-indigo-600">
            Explore by interest
          </p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
            Popular Categories
          </h2>
          <p className="mt-3 text-gray-500">
            Find events based on what you love.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                key={category.name}
                to={`/events?category=${encodeURIComponent(category.name)}`}
                className="group rounded-2xl border border-gray-100 bg-white p-7 text-center shadow-sm transition hover:-translate-y-2 hover:border-indigo-200 hover:shadow-lg"
              >
                <div
                  className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${category.color} transition group-hover:scale-110`}
                >
                  <Icon size={30} />
                </div>

                <h3 className="mt-5 font-semibold text-gray-800">
                  {category.name}
                </h3>

                <p className="mt-1 text-sm text-gray-400">
                  Explore events
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Events Section */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-semibold uppercase tracking-wider text-indigo-600">
                Don't miss out
              </p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
                Featured Events
              </h2>
              <p className="mt-3 text-gray-500">
                Check out some of our upcoming events.
              </p>
            </div>

            <Link
              to="/events"
              className="inline-flex items-center gap-2 font-semibold text-indigo-600 transition hover:text-indigo-800"
            >
              View All Events <ArrowRight size={18} />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <LoaderCircle className="animate-spin text-indigo-600" size={36} />
            </div>
          ) : error ? (
            <div className="rounded-xl bg-red-50 py-10 text-center text-red-600">
              {error}
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 py-16 text-center">
              <CalendarDays className="mx-auto text-gray-400" size={42} />
              <h3 className="mt-4 text-lg font-semibold text-gray-800">
                No featured events available
              </h3>
              <p className="mt-2 text-gray-500">
                Please check back later for upcoming events.
              </p>
              <Link
                to="/events"
                className="mt-5 inline-flex items-center gap-2 font-semibold text-indigo-600"
              >
                Explore all events <ArrowRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <article
                  key={event._id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-52 overflow-hidden bg-indigo-100">
                    {event.image || event.imageUrl ? (
                      <img
                        src={event.image || event.imageUrl}
                        alt={event.name}
                        className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-200 to-purple-200">
                        <Ticket size={55} className="text-indigo-600" />
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-indigo-700 shadow">
                      {event.category}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="line-clamp-1 text-xl font-bold text-gray-900">
                      {event.name}
                    </h3>

                    <div className="mt-4 space-y-2 text-sm text-gray-500">
                      <p className="flex items-center gap-2">
                        <CalendarDays size={16} className="text-indigo-600" />
                        {formatDate(event.date)}
                      </p>

                      <p className="flex items-center gap-2">
                        <MapPin size={16} className="text-indigo-600" />
                        {event.venue}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                      <div>
                        <p className="text-xs text-gray-400">Starting from</p>
                        <p className="text-xl font-bold text-indigo-600">
                          ₹{event.price}
                        </p>
                      </div>

                      <Link
                        to={`/events/${event._id}`}
                        className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-gradient-to-r from-indigo-700 to-purple-700 px-6 py-16 text-center text-white">
        <h2 className="text-3xl font-bold md:text-4xl">
          Ready for your next adventure?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-indigo-100">
          Explore upcoming events and book your tickets today.
        </p>
        <Link
          to="/events"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-indigo-700 transition hover:bg-indigo-50"
        >
          Browse All Events <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
};

export default Home;
