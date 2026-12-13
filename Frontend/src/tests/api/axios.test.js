
import { describe, it, expect, beforeEach, vi } from "vitest";

// ==========================================
// MOCK AXIOS
// ==========================================

const {
  mockApi,
  mockAxiosCreate,
  getAxiosConfig,
  getRequestInterceptor,
  getRequestErrorInterceptor,
} = vi.hoisted(() => {
  let axiosConfig;
  let requestInterceptor;
  let requestErrorInterceptor;

  const mockApi = {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),

    interceptors: {
      request: {
        use: vi.fn((success, error) => {
          requestInterceptor = success;
          requestErrorInterceptor = error;
        }),
      },
    },
  };

  const mockAxiosCreate = vi.fn((config) => {
    axiosConfig = config;
    return mockApi;
  });

  return {
    mockApi,
    mockAxiosCreate,

    getAxiosConfig: () => axiosConfig,
    getRequestInterceptor: () => requestInterceptor,
    getRequestErrorInterceptor: () => requestErrorInterceptor,
  };
});

vi.mock("axios", () => ({
  default: {
    create: mockAxiosCreate,
  },
}));

// Import after mocking Axios
import api, {
  authAPI,
  eventAPI,
  bookingAPI,
} from "../../api/axios";

// ==========================================
// TESTS
// ==========================================

describe("Axios API Tests", () => {
  beforeEach(() => {
    localStorage.clear();

    // Clear only API method calls.
    // Do not clear interceptor callbacks or configuration.
    mockApi.get.mockClear();
    mockApi.post.mockClear();
    mockApi.put.mockClear();
    mockApi.delete.mockClear();
  });

  // ==========================================
  // AXIOS CONFIGURATION
  // ==========================================

  describe("Axios Configuration", () => {
    it("should create axios instance with correct configuration", () => {
      expect(getAxiosConfig()).toEqual({
        baseURL: "https://book-my-events-1w8z.vercel.app/api",
        headers: {
          "Content-Type": "application/json",
        },
      });
    });

    it("should export axios instance", () => {
      expect(api).toBe(mockApi);
    });
  });

  // ==========================================
  // JWT INTERCEPTOR
  // ==========================================

  describe("JWT Request Interceptor", () => {
    it("should register request interceptor", () => {
      expect(getRequestInterceptor()).toBeTypeOf("function");

      expect(getRequestErrorInterceptor()).toBeTypeOf("function");
    });

    it("should attach JWT token to request headers", () => {
      localStorage.setItem("token", "test-jwt-token");

      const config = {
        headers: {},
      };

      const result = getRequestInterceptor()(config);

      expect(result.headers.Authorization).toBe(
        "Bearer test-jwt-token"
      );
    });

    it("should not attach Authorization header without token", () => {
      const config = {
        headers: {},
      };

      const result = getRequestInterceptor()(config);

      expect(result.headers.Authorization).toBeUndefined();
    });

    it("should reject interceptor errors", async () => {
      const error = new Error("Request failed");

      await expect(
        getRequestErrorInterceptor()(error)
      ).rejects.toThrow("Request failed");
    });
  });

  // ==========================================
  // AUTHENTICATION APIs
  // ==========================================

  describe("Authentication APIs", () => {
    it("should call register API", () => {
      const data = {
        name: "Test User",
        email: "test@example.com",
        password: "password123",
        role: "user",
      };

      authAPI.register(data);

      expect(mockApi.post).toHaveBeenCalledWith(
        "/auth/register",
        data
      );
    });

    it("should call login API", () => {
      const data = {
        email: "test@example.com",
        password: "password123",
      };

      authAPI.login(data);

      expect(mockApi.post).toHaveBeenCalledWith(
        "/auth/login",
        data
      );
    });
  });

  // ==========================================
  // EVENT APIs
  // ==========================================

  describe("Event APIs", () => {
    it("should fetch all events", () => {
      eventAPI.getUpcoming();

      expect(mockApi.get).toHaveBeenCalledWith("/events");
    });

    it("should search events with query parameters", () => {
      const params = {
        name: "Music",
        category: "Concert",
      };

      eventAPI.searchEvents(params);

      expect(mockApi.get).toHaveBeenCalledWith(
        "/events/search",
        { params }
      );
    });

    it("should create event with multipart form data", () => {
      const data = new FormData();

      eventAPI.create(data);

      expect(mockApi.post).toHaveBeenCalledWith(
        "/events",
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
    });

    it("should update event", () => {
      const id = "event123";
      const data = new FormData();

      eventAPI.update(id, data);

      expect(mockApi.put).toHaveBeenCalledWith(
        `/events/${id}`,
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
    });

    it("should delete event", () => {
      eventAPI.delete("event123");

      expect(mockApi.delete).toHaveBeenCalledWith(
        "/events/event123"
      );
    });
  });

  // ==========================================
  // BOOKING APIs
  // ==========================================

  describe("Booking APIs", () => {
    it("should book event tickets", () => {
      bookingAPI.book("event123", 2);

      expect(mockApi.post).toHaveBeenCalledWith(
        "/bookings/event123/book",
        { tickets: 2 }
      );
    });

    it("should add seats to an event", () => {
      bookingAPI.addSeats("event123", 10);

      expect(mockApi.post).toHaveBeenCalledWith(
        "/bookings/event123/add-seats",
        { seats: 10 }
      );
    });

    it("should fetch logged-in user's bookings", () => {
      bookingAPI.getMyBookings();

      expect(mockApi.get).toHaveBeenCalledWith("/bookings/me");
    });

    it("should cancel booking", () => {
      bookingAPI.cancelBooking("booking123");

      expect(mockApi.post).toHaveBeenCalledWith(
        "/bookings/booking123/cancel"
      );
    });
  });
});
