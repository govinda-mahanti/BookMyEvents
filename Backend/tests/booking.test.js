
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

import app from "../src/app.js";
import User from "../src/models/user.model.js";
import Event from "../src/models/event.model.js";
import Booking from "../src/models/booking.model.js";
import generateToken from "../src/utils/generateToken.js";

let mongoServer;

let adminToken;
let userToken;
let anotherUserToken;

let adminUser;
let user;
let anotherUser;

let eventId;
let bookingId;

const sampleEvent = {
  name: "Tech Conference 2027",
  description: "A conference about modern technology.",
  venue: "Bengaluru",
  category: "Technology",
  date: "2027-06-15T10:00:00.000Z",
  price: 499,
  totalSeats: 100,
};

const createUser = async (name, email, role = "user") => {
  return await User.create({
    name,
    email,
    password: "password123",
    role,
  });
};

const createEvent = async () => {
  return await Event.create({
    ...sampleEvent,
    createdBy: adminUser._id,
  });
};

beforeAll(async () => {
  process.env.JWT_SECRET = "test_secret_key";

  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri());

  adminUser = await createUser(
    "Admin User",
    "admin@test.com",
    "admin"
  );

  user = await createUser(
    "Normal User",
    "user@test.com"
  );

  anotherUser = await createUser(
    "Another User",
    "another@test.com"
  );

  adminToken = generateToken(adminUser._id);
  userToken = generateToken(user._id);
  anotherUserToken = generateToken(anotherUser._id);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Booking.deleteMany({});
  await Event.deleteMany({});

  const event = await createEvent();
  eventId = event._id.toString();
});

// POST /api/bookings/:id/book

describe("POST /api/bookings/:id/book", () => {
  test("Should book tickets successfully", async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 2,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.booking.tickets).toBe(2);

    const event = await Event.findById(eventId);

    expect(event.availableSeats).toBe(98);
  });

  test("Should not book tickets without authentication", async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/book`)
      .send({
        tickets: 2,
      });

    expect(res.statusCode).toBe(401);
  });

  test("Should not book more tickets than available seats", async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 101,
      });

    expect(res.statusCode).toBe(400);
  });

  test("Should reject zero tickets", async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 0,
      });

    expect(res.statusCode).toBe(400);
  });

  test("Should reject negative tickets", async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: -2,
      });

    expect(res.statusCode).toBe(400);
  });

  test("Should reject missing ticket quantity", async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({});

    expect(res.statusCode).toBe(400);
  });

  test("Should reject decimal ticket quantity", async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 1.5,
      });

    expect(res.statusCode).toBe(400);
  });

  test("Should return 404 for a non-existing event", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .post(`/api/bookings/${fakeId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 2,
      });

    expect(res.statusCode).toBe(404);
  });

  test("Should reject an invalid event ID", async () => {
    const res = await request(app)
      .post("/api/bookings/invalid-id/book")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 2,
      });

    expect(res.statusCode).toBe(400);
  });

  test("Should not book a past event", async () => {
    const pastEvent = await Event.create({
      ...sampleEvent,
      name: "Past Event",
      date: "2020-01-01T10:00:00.000Z",
      createdBy: adminUser._id,
    });

    const res = await request(app)
      .post(`/api/bookings/${pastEvent._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 2,
      });

    expect(res.statusCode).toBe(400);
  });
});

// POST /api/bookings/:id/add-seats

describe("POST /api/bookings/:id/add-seats", () => {
  test("Should add seats as admin", async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        seats: 50,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);

    const event = await Event.findById(eventId);

    expect(event.totalSeats).toBe(150);
    expect(event.availableSeats).toBe(150);
  });

  test("Should not add seats as a normal user", async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        seats: 50,
      });

    expect(res.statusCode).toBe(403);
  });

  test("Should reject adding seats without authentication", async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/add-seats`)
      .send({
        seats: 50,
      });

    expect(res.statusCode).toBe(401);
  });

  test("Should reject zero seats", async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        seats: 0,
      });

    expect(res.statusCode).toBe(400);
  });

  test("Should reject negative seats", async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        seats: -10,
      });

    expect(res.statusCode).toBe(400);
  });

  test("Should reject decimal seat quantity", async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        seats: 2.5,
      });

    expect(res.statusCode).toBe(400);
  });

  test("Should return 404 for a non-existing event", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .post(`/api/bookings/${fakeId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        seats: 50,
      });

    expect(res.statusCode).toBe(404);
  });
});

// GET /api/bookings/me

describe("GET /api/bookings/me", () => {
  test("Should return the logged-in user's bookings", async () => {
    await request(app)
      .post(`/api/bookings/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 2,
      });

    const res = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.bookings)).toBe(true);
    expect(res.body.bookings.length).toBe(1);
  });

  test("Should return only the logged-in user's bookings", async () => {
    await request(app)
      .post(`/api/bookings/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 2,
      });

    await request(app)
      .post(`/api/bookings/${eventId}/book`)
      .set("Authorization", `Bearer ${anotherUserToken}`)
      .send({
        tickets: 3,
      });

    const res = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.bookings.length).toBe(1);
    expect(res.body.bookings[0].tickets).toBe(2);
  });

  test("Should return an empty array when user has no bookings", async () => {
    const res = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.bookings).toEqual([]);
  });

  test("Should reject requests without authentication", async () => {
    const res = await request(app).get("/api/bookings/me");

    expect(res.statusCode).toBe(401);
  });
});

// POST /api/bookings/:id/cancel

describe("POST /api/bookings/:id/cancel", () => {
  beforeEach(async () => {
    const res = await request(app)
      .post(`/api/bookings/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 2,
      });

    bookingId = res.body.booking._id;
  });

  test("Should cancel the user's own booking", async () => {
    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);

    const booking = await Booking.findById(bookingId);
    const event = await Event.findById(eventId);

    expect(booking.status).toBe("cancelled");
    expect(event.availableSeats).toBe(100);
  });

  test("Should not cancel another user's booking", async () => {
    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${anotherUserToken}`);

    expect(res.statusCode).toBe(403);

    const booking = await Booking.findById(bookingId);

    expect(booking.status).toBe("confirmed");
  });

  test("Should reject cancellation without authentication", async () => {
    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`);

    expect(res.statusCode).toBe(401);
  });

  test("Should return 404 for a non-existing booking", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .post(`/api/bookings/${fakeId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(404);
  });

  test("Should reject invalid booking ID", async () => {
    const res = await request(app)
      .post("/api/bookings/invalid-id/cancel")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(400);
  });

  test("Should not cancel an already cancelled booking", async () => {
    await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(400);
  });
});
