
import axios from "axios";

// Axios instance
const api = axios.create({
  baseURL: "https://book-my-events-1w8z.vercel.app/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ================= AUTH APIs =================

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
};

// ================= EVENT APIs =================

export const eventAPI = {
  // Get all upcoming events
  getUpcoming: () => api.get("/events"),

  // Search events using query parameters
  searchEvents: (params) => api.get("/events/search", { params }),

  // Create event (Admin)
  create: (data) =>
    api.post("/events", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Update event (Admin)
  update: (id, data) =>
    api.put(`/events/${id}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Delete event (Admin)
  delete: (id) => api.delete(`/events/${id}`),
};

// ================= BOOKING APIs =================

export const bookingAPI = {
  // Book event tickets
  book: (eventId, tickets) =>
    api.post(`/bookings/${eventId}/book`, { tickets }),

  // Add seats (Admin)
  addSeats: (eventId, seats) =>
    api.post(`/bookings/${eventId}/add-seats`, { seats }),

  // Get logged-in user's bookings
  getMyBookings: () => api.get("/bookings/me"),

  // Cancel booking
  cancelBooking: (bookingId) =>
    api.post(`/bookings/${bookingId}/cancel`),
};

export default api;
