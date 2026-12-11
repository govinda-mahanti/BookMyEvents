
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

import app from "../src/app.js";
import User from "../src/models/user.model.js";
import Event from "../src/models/event.model.js";
import generateToken from "../src/utils/generateToken.js";

let mongoServer;
let adminToken;
let userToken;
let adminUser;
let eventId;
let sampleEvent;

const createUser = async (role = "user") => {
  const user = await User.create({
    name: `${role} User`,
    email: `${role}@test.com`,
    password: "password123",
    role,
  });

  return {
    user,
    token: generateToken(user._id),
  };
};

beforeAll(async () => {
  process.env.JWT_SECRET = "test_secret_key";

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  const admin = await createUser("admin");
  const normalUser = await createUser("user");

  adminUser = admin.user;
  adminToken = admin.token;
  userToken = normalUser.token;
});

beforeEach(async () => {
  await Event.deleteMany({});

  const sampleEvent = {
  name: "Tech Conference",
  description: "A technology conference",
  category: "Technology",
  venue: "Bangalore",
  date: new Date("2027-05-20"),
  price: 500,
  totalSeats: 100,
  createdBy: adminUser._id,
};

  const event = await Event.create(sampleEvent);
  eventId = event._id.toString();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("Event API", () => {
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
      await Event.create({
        ...sampleEvent,
        name: "Past Event",
        date: new Date("2020-01-01"),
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
        .get("/api/events/search?venue=Bangalore")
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
        .get("/api/events/search?startDate=2027-01-01&endDate=2027-12-31")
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
  });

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
