
import request from "supertest";
import app from "../src/app.js";

describe("Authentication API", () => {
  test("API should be running", async () => {
    const response = await request(app)
      .get("/api/health");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
  });

  test("Should return 404 for undefined auth route", async () => {
    const response = await request(app)
      .post("/api/auth/register");

    expect(response.statusCode).toBe(404);
  });
});
