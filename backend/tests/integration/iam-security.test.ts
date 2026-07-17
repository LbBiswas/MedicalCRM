import request from "supertest";
import { createApp } from "../../src/app";

interface ErrorBody {
  readonly success: boolean;
}

describe("Sprint 1 IAM security gates", () => {
  const app = createApp();

  it("rejects protected endpoints without authentication", async () => {
    const response = await request(app).get("/hms/api/users").set("X-Hospital-Id", "HOSP1");

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });

  it("validates login request bodies before service execution", async () => {
    const response = await request(app).post("/hms/api/auth/login").send({ username: "admin" });

    expect(response.status).toBe(400);
    expect((response.body as ErrorBody).success).toBe(false);
  });

  it("rejects malformed bearer tokens", async () => {
    const response = await request(app)
      .get("/hms/api/auth/me")
      .set("Authorization", "Bearer malformed")
      .set("X-Hospital-Id", "HOSP1");

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });
});
