import request from "supertest";
import { createApp } from "../../src/app";

interface ErrorBody {
  readonly success: boolean;
}

describe("Sprint 3B appointment protected endpoint security", () => {
  const app = createApp();
  const id = "85c91b28-725c-45a9-8245-28150d953fa4";

  it.each([
    ["POST", "/hms/api/appointment/search"],
    ["GET", "/hms/api/appointment/number/VIS2026000001"],
    ["GET", `/hms/api/appointment/${id}`],
    ["POST", "/hms/api/appointment/register"],
    ["PUT", `/hms/api/appointment/update/${id}`],
    ["PATCH", `/hms/api/appointments/${id}/cancel`],
    ["GET", `/hms/api/appointment/search/${id}/2026-07-20/count`],
    ["GET", `/hms/api/appointment/search/${id}/2026-07-20/scheduled/count`],
    ["GET", `/hms/api/appointment/search/${id}/2026/7/status/count`]
  ])("rejects unauthenticated %s %s", async (method, path) => {
    const agent = request(app);
    const response =
      method === "GET"
        ? await agent.get(path).set("X-Hospital-Id", id)
        : method === "PUT"
          ? await agent.put(path).set("X-Hospital-Id", id).send({})
          : method === "PATCH"
            ? await agent.patch(path).set("X-Hospital-Id", id).send({})
            : await agent.post(path).set("X-Hospital-Id", id).send({});

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });

  it("does not validate appointment payload before authentication", async () => {
    const response = await request(app).post("/hms/api/appointment/register").send({});

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });
});
