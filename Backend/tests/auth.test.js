import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

import app from "../src/app.js";
import User from "../src/models/user.model.js";

let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = "test_secret_key";
  process.env.JWT_EXPIRES_IN = "1h";

  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("Authentication API", () => {

  // REGISTER TESTS

  describe("POST /api/auth/register", () => {

    test("Should register a new user successfully", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Govinda",
          email: "govinda@example.com",
          password: "password123"
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Registration successful");
      expect(response.body.token).toBeDefined();

      expect(response.body.user).toMatchObject({
        name: "Govinda",
        email: "govinda@example.com",
        role: "user"
      });
    });

    test("Should return 400 if required fields are missing", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          email: "govinda@example.com"
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("Should return 409 if email already exists", async () => {
      await User.create({
        name: "Govinda",
        email: "govinda@example.com",
        password: "password123"
      });

      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Another User",
          email: "govinda@example.com",
          password: "password123"
        });

      expect(response.statusCode).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Email already registered");
    });

    test("Should register an admin successfully", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test Admin",
      email: "admin@example.com",
      password: "password123",
      role: "admin"
    });

  expect(response.statusCode).toBe(201);
  expect(response.body.success).toBe(true);
  expect(response.body.user.role).toBe("admin");
});

    test("Should store hashed password instead of plain password", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({
          name: "Govinda",
          email: "govinda@example.com",
          password: "password123"
        });

      const user = await User.findOne({
        email: "govinda@example.com"
      }).select("+password");

      expect(user.password).not.toBe("password123");
    });

  });

  // LOGIN TESTS

  describe("POST /api/auth/login", () => {

    beforeEach(async () => {
      await User.create({
        name: "Govinda",
        email: "govinda@example.com",
        password: "password123"
      });
    });

    test("Should login successfully with correct credentials", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "govinda@example.com",
          password: "password123"
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Login successful");
      expect(response.body.token).toBeDefined();

      expect(response.body.user.email).toBe("govinda@example.com");
    });

    test("Should reject incorrect password", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "govinda@example.com",
          password: "wrongpassword"
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test("Should reject unregistered email", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "unknown@example.com",
          password: "password123"
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test("Should return 401 if email or password is missing", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "govinda@example.com"
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });

  });

});
