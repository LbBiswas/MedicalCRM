import request from "supertest";
import { createApp } from "../../src/app";

interface ErrorBody {
  readonly success: boolean;
}

describe("Sprint 2 protected endpoint security", () => {
  const app = createApp();

  it.each([
    ["GET", "/hms/api/tax/active?hospitalId=85c91b28-725c-45a9-8245-28150d953fa4"],
    ["POST", "/hms/api/department/search"],
    ["POST", "/hms/api/specialization/search"],
    ["GET", "/hms/api/staff?hospitalId=85c91b28-725c-45a9-8245-28150d953fa4"],
    ["POST", "/hms/api/doctor/search"]
  ])("rejects unauthenticated %s %s", async (method, path) => {
    const response =
      method === "GET"
        ? await request(app).get(path).set("X-Hospital-Id", "HOSP1")
        : await request(app).post(path).set("X-Hospital-Id", "HOSP1").send({});

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });

  it("validates public route shape before auth is not applied to protected routes", async () => {
    const response = await request(app).post("/hms/api/doctor/register").send({});

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });
});
