import request from "supertest";
import { createApp } from "../../src/app";

interface ErrorBody {
  readonly success: boolean;
}

describe("Sprint 4B.2 medical record protected endpoint security", () => {
  const app = createApp();
  const hospitalId = "11111111-1111-4111-8111-111111111111";
  const id = "66666666-6666-4666-8666-666666666666";

  it.each([
    ["GET", `/hms/api/medical-records?hospitalId=${hospitalId}`],
    ["POST", "/hms/api/medical-records/register"],
    ["GET", `/hms/api/medical-records/${id}`],
    ["PATCH", `/hms/api/medical-records/${id}`],
    ["POST", `/hms/api/medical-records/${id}/lock`],
    ["POST", `/hms/api/medical-records/${id}/amendments`]
  ])("rejects unauthenticated %s %s", async (method, path) => {
    const agent = request(app);
    const response =
      method === "GET"
        ? await agent.get(path).set("X-Hospital-Id", hospitalId)
        : method === "PATCH"
          ? await agent.patch(path).set("X-Hospital-Id", hospitalId).send({})
          : await agent.post(path).set("X-Hospital-Id", hospitalId).send({});

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });

  it("does not validate registration payload before authentication", async () => {
    const response = await request(app).post("/hms/api/medical-records/register").send({});

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });
});
