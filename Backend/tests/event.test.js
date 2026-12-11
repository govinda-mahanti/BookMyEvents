
import request from "supertest";
import app from "../src/app.js";

describe("Event API", () => {
  test("Should return 404 for undefined event route", async () => {
    const response = await request(app)
      .get("/api/events");

    expect(response.statusCode).toBe(404);
  });
});
