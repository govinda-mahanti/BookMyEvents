
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  CalendarDays,
  MapPin,
  Ticket,
  UserRound,
  Mail,
  ShieldCheck,
  LoaderCircle,
  XCircle,
} from "lucide-react";

import { bookingAPI } from "../api/axios";

const Profile = () => {
  const { user } = useSelector((state) => state.auth);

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
        [];

      setBookings(bookingData);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch bookings"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Cancel booking
  const handleCancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setError("");

      await bookingAPI.cancelBooking(bookingId);

      setBookings((prev) =>
        prev.filter((booking) => booking._id !== bookingId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to cancel booking"
      );
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Page Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900">
            My Profile
          </h1>
          <p className="mt-2 text-gray-500">
            Manage your account and view your event bookings.
          </p>
        </div>

        {/* Profile Information */}
        <section className="mb-10 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="h-32 bg-gradient-to-r from-indigo-600 to-purple-600" />

          <div className="px-6 pb-7">
            <div className="-mt-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-indigo-100 text-indigo-700 shadow-sm">
                  <UserRound size={42} />
                </div>

                <div className="pb-2">
                  <h2 className="text-xl font-bold text-gray-900">
                    {user?.name || "User"}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {user?.role || "user"}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
                <ShieldCheck size={16} />
                Active Account
              </span>
            </div>

            <div className="mt-8 grid gap-5 border-t border-gray-100 pt-6 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <UserRound size={20} />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Full Name</p>
                  <p className="font-medium text-gray-800">
                    {user?.name || "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Email Address</p>
                  <p className="font-medium text-gray-800">
                    {user?.email || "Not available"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Booking History */}
        <section>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                My Bookings
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your event ticket booking history.
              </p>
            </div>

            <span className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
              {bookings.length} Bookings
            </span>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="flex justify-center rounded-2xl bg-white py-16">
              <LoaderCircle
                size={36}
                className="animate-spin text-indigo-600"
              />
            </div>
          ) : bookings.length === 0 ? (
            /* Empty State */
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <Ticket size={30} />
              </div>

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                No bookings yet
              </h3>

              <p className="mt-2 text-gray-500">
                You haven't booked any events. Explore events and find
                something exciting!
              </p>

              <a
                href="/events"
                className="mt-6 inline-flex rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
              >
                Explore Events
              </a>
            </div>
          ) : (
            /* Booking Cards */
            <div className="space-y-5">
              {bookings.map((booking) => {
                const event = booking.event || {};
                const isCancelling = cancellingId === booking._id;

                return (
                  <article
                    key={booking._id}
                    className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex gap-4">
                        <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:flex">
                          <Ticket size={30} />
                        </div>

                        <div>
                          <h3 className="text-lg font-bold text-gray-900">
                            {event.name || "Event"}
                          </h3>

                          <div className="mt-3 space-y-2 text-sm text-gray-500">
                            <p className="flex items-center gap-2">
                              <CalendarDays
                                size={16}
                                className="text-indigo-600"
                              />
                              {formatDate(event.date)}
                            </p>

                            <p className="flex items-center gap-2">
                              <MapPin
                                size={16}
                                className="text-indigo-600"
                              />
                              {event.venue || "Venue not available"}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4 sm:border-0 sm:pt-0">
                        <div className="grid grid-cols-2 gap-6 text-sm">
                          <div>
                            <p className="text-gray-400">Tickets</p>
                            <p className="mt-1 font-semibold text-gray-800">
                              {booking.quantity}
                            </p>
                          </div>

                          <div>
                            <p className="text-gray-400">Total Amount</p>
                            <p className="mt-1 font-bold text-indigo-600">
                              ₹{booking.totalPrice}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-3">
                          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold capitalize text-green-700">
                            {booking.status || "confirmed"}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              handleCancelBooking(booking._id)
                            }
                            disabled={isCancelling}
                            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isCancelling ? (
                              <LoaderCircle
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <XCircle size={15} />
                            )}
                            {isCancelling ? "Cancelling..." : "Cancel Booking"}
                          </button>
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
    </div>
  );
};

export default Profile;
