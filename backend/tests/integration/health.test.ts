import request from "supertest";
import { createApp } from "../../src/app";

describe("foundation health api", () => {
  const app = createApp();

  it("returns a standardized health response", async () => {
    const response = await request(app).get("/hms/api/health").expect(200);

    expect(response.body).toEqual({
      success: true,
      message: "Service is healthy",
      data: {
        status: "ok",
        environment: "test"
      }
    });
    expect(response.headers["x-request-id"]).toBeDefined();
    expect(response.headers["x-correlation-id"]).toBeDefined();
  });
});
