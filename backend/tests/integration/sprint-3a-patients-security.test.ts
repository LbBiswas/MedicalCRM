import request from "supertest";
import { createApp } from "../../src/app";

interface ErrorBody {
  readonly success: boolean;
}

describe("Sprint 3A patient protected endpoint security", () => {
  const app = createApp();

  it.each([
    ["POST", "/hms/api/patients/search"],
    ["GET", "/hms/api/patients/fetch-by-id/85c91b28-725c-45a9-8245-28150d953fa4"],
    ["POST", "/hms/api/patients/register"],
    ["PUT", "/hms/api/patients/85c91b28-725c-45a9-8245-28150d953fa4"],
    ["DELETE", "/hms/api/patients/85c91b28-725c-45a9-8245-28150d953fa4"]
  ])("rejects unauthenticated %s %s", async (method, path) => {
    const agent = request(app);
    const response =
      method === "GET"
        ? await agent.get(path).set("X-Hospital-Id", "HOSP1")
        : method === "PUT"
          ? await agent.put(path).set("X-Hospital-Id", "HOSP1").send({})
          : method === "DELETE"
            ? await agent.delete(path).set("X-Hospital-Id", "HOSP1")
            : await agent.post(path).set("X-Hospital-Id", "HOSP1").send({});

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });

  it("does not validate patient payload before authentication on protected registration", async () => {
    const response = await request(app).post("/hms/api/patients/register").send({});

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });
});
