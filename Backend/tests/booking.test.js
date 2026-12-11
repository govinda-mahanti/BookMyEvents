
import request from "supertest";
import app from "../src/app.js";

describe("Booking API", () => {
  test("Should return 404 for undefined booking route", async () => {
    const response = await request(app)
      .get("/api/bookings/my");

    expect(response.statusCode).toBe(404);
  });
});
