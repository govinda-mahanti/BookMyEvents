import { jest } from "@jest/globals";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

// Mock Cloudinary before importing application modules
jest.unstable_mockModule("../src/utils/uploadToCloudinary.js", () => ({
  default: jest.fn(),
}));

jest.unstable_mockModule("../src/config/cloudinary.js", () => ({
  default: {
    uploader: {
      destroy: jest.fn(),
    },
  },
}));

// Dynamic imports after mocking
const { default: app } = await import("../src/app.js");
const { default: User } = await import("../src/models/user.model.js");
const { default: Event } = await import("../src/models/event.model.js");
const { default: generateToken } = await import(
  "../src/utils/generateToken.js"
);

const { default: uploadToCloudinary } = await import(
  "../src/utils/uploadToCloudinary.js"
);

const { default: cloudinary } = await import(
  "../src/config/cloudinary.js"
);

let mongoServer;
let adminToken;
let userToken;
let eventId;

// Create user and generate token
const createUser = async (role = "user") => {
  const user = await User.create({
    name: `${role} User`,
    email: `${role}@test.com`,
    password: "password123",
    role,
  });

  return generateToken(user._id);
};

// Sample event data
const sampleEvent = {
  name: "Tech Conference 2027",
  description: "A conference about modern technology.",
  venue: "Bengaluru",
  category: "Technology",
  date: "2027-06-15T10:00:00.000Z",
  price: 499,
  totalSeats: 100,
};

// Database setup
beforeAll(async () => {
  process.env.JWT_SECRET = "test_secret_key";

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  adminToken = await createUser("admin");
  userToken = await createUser("user");
});

// Database cleanup
afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

// Reset database and mocks before every test
beforeEach(async () => {
  await Event.deleteMany({});

  jest.clearAllMocks();

  const admin = await User.findOne({ email: "admin@test.com" });

  const event = await Event.create({
    ...sampleEvent,
    createdBy: admin._id,
  });

  eventId = event._id.toString();

  uploadToCloudinary.mockResolvedValue({
    url: "https://res.cloudinary.com/demo/image/upload/event.jpg",
    public_id: "book-my-events/event",
  });

  cloudinary.uploader.destroy.mockResolvedValue({
    result: "ok",
  });
});

describe("Event API", () => {
  // ==========================================
  // POST /api/events
  // ==========================================

  describe("POST /api/events", () => {
    test("Should create an event as admin", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          ...sampleEvent,
          name: "New Music Festival",
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.event.name).toBe("New Music Festival");
    });

    test("Should create an event with an image", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .field("name", "Image Event")
        .field("description", "Event with image")
        .field("venue", "Bengaluru")
        .field("category", "Technology")
        .field("date", sampleEvent.date)
        .field("price", "499")
        .field("totalSeats", "100")
        .attach("image", Buffer.from("fake image"), {
          filename: "event.jpg",
          contentType: "image/jpeg",
        });

      expect(res.statusCode).toBe(201);
      expect(uploadToCloudinary).toHaveBeenCalled();

      expect(res.body.event.image.url).toBe(
        "https://res.cloudinary.com/demo/image/upload/event.jpg"
      );
    });

    test("Should not create an event as a normal user", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send(sampleEvent);

      expect(res.statusCode).toBe(403);
    });

    test("Should not create an event without authentication", async () => {
      const res = await request(app)
        .post("/api/events")
        .send(sampleEvent);

      expect(res.statusCode).toBe(401);
    });

    test("Should validate required event fields", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Incomplete Event",
        });

      expect(res.statusCode).toBe(400);
    });
  });

  // ==========================================
  // GET /api/events
  // ==========================================

  describe("GET /api/events", () => {
    test("Should return all upcoming events", async () => {
      const res = await request(app)
        .get("/api/events")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.events)).toBe(true);
      expect(res.body.events.length).toBeGreaterThan(0);
    });

    test("Should not return past events", async () => {
      const admin = await User.findOne({ email: "admin@test.com" });

      await Event.create({
        ...sampleEvent,
        name: "Past Event",
        date: "2020-01-01T10:00:00.000Z",
        createdBy: admin._id,
      });

      const res = await request(app)
        .get("/api/events")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);

      const pastEvent = res.body.events.find(
        (event) => event.name === "Past Event"
      );

      expect(pastEvent).toBeUndefined();
    });

    test("Should reject requests without authentication", async () => {
      const res = await request(app).get("/api/events");

      expect(res.statusCode).toBe(401);
    });
  });

  // ==========================================
  // GET /api/events/search
  // ==========================================

  describe("GET /api/events/search", () => {
    test("Should search events by name", async () => {
      const res = await request(app)
        .get("/api/events/search?name=Tech")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.events.length).toBeGreaterThan(0);
    });

    test("Should search events by venue", async () => {
      const res = await request(app)
        .get("/api/events/search?venue=Bengaluru")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.events.length).toBeGreaterThan(0);
    });

    test("Should search events by category", async () => {
      const res = await request(app)
        .get("/api/events/search?category=Technology")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.events.length).toBeGreaterThan(0);
    });

    test("Should search events by date range", async () => {
      const res = await request(app)
        .get(
          "/api/events/search?startDate=2027-01-01&endDate=2027-12-31"
        )
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.events.length).toBeGreaterThan(0);
    });

    test("Should search events by price range", async () => {
      const res = await request(app)
        .get("/api/events/search?minPrice=100&maxPrice=500")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.events.length).toBeGreaterThan(0);
    });

    test("Should return an empty array when no events match", async () => {
      const res = await request(app)
        .get("/api/events/search?name=NonExistingEvent")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.events).toEqual([]);
    });

    test("Should reject search without authentication", async () => {
      const res = await request(app)
        .get("/api/events/search?name=Tech");

      expect(res.statusCode).toBe(401);
    });
  });

  // ==========================================
  // PUT /api/events/:id
  // ==========================================

  describe("PUT /api/events/:id", () => {
    test("Should update an event as admin", async () => {
      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Updated Tech Conference",
          price: 799,
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.event.name).toBe("Updated Tech Conference");
      expect(res.body.event.price).toBe(799);
    });

    test("Should update event image", async () => {
      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .attach("image", Buffer.from("new fake image"), {
          filename: "new-event.jpg",
          contentType: "image/jpeg",
        });

      expect(res.statusCode).toBe(200);
      expect(uploadToCloudinary).toHaveBeenCalled();

      expect(res.body.event.image.url).toBe(
        "https://res.cloudinary.com/demo/image/upload/event.jpg"
      );
    });

    test("Should preserve existing image when no new image is provided", async () => {
      await Event.findByIdAndUpdate(eventId, {
        image: {
          url: "https://example.com/old.jpg",
          public_id: "old-event-image",
        },
      });

      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Updated Without Image",
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.event.image.url).toBe("https://example.com/old.jpg");
      expect(uploadToCloudinary).not.toHaveBeenCalled();
    });

    test("Should delete old image when replacing it", async () => {
      await Event.findByIdAndUpdate(eventId, {
        image: {
          url: "https://example.com/old.jpg",
          public_id: "old-event-image",
        },
      });

      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .attach("image", Buffer.from("new fake image"), {
          filename: "new-event.jpg",
          contentType: "image/jpeg",
        });

      expect(res.statusCode).toBe(200);

      expect(cloudinary.uploader.destroy).toHaveBeenCalledWith(
        "old-event-image"
      );
    });

    test("Should not update an event as a normal user", async () => {
      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          name: "Unauthorized Update",
        });

      expect(res.statusCode).toBe(403);
    });

    test("Should return 404 for a non-existing event", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const res = await request(app)
        .put(`/api/events/${fakeId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Updated Event",
        });

      expect(res.statusCode).toBe(404);
    });

    test("Should reject invalid event ID", async () => {
      const res = await request(app)
        .put("/api/events/invalid-id")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Updated Event",
        });

      expect(res.statusCode).toBe(400);
    });

    test("Should reject update without valid fields or image", async () => {
      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({});

      expect(res.statusCode).toBe(400);
    });
  });

  // ==========================================
  // DELETE /api/events/:id
  // ==========================================

  describe("DELETE /api/events/:id", () => {
    test("Should delete an event as admin", async () => {
      const res = await request(app)
        .delete(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      const deletedEvent = await Event.findById(eventId);
      expect(deletedEvent).toBeNull();
    });

    test("Should not delete an event as a normal user", async () => {
      const res = await request(app)
        .delete(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.statusCode).toBe(403);
    });

    test("Should return 404 for a non-existing event", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const res = await request(app)
        .delete(`/api/events/${fakeId}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(404);
    });

    test("Should reject invalid event ID", async () => {
      const res = await request(app)
        .delete("/api/events/invalid-id")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(400);
    });
  });
});
