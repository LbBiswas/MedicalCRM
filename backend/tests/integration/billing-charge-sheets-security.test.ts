import request from "supertest";
import { createApp } from "../../src/app";

interface ErrorBody {
  readonly success: boolean;
}

describe("billing charge sheet protected endpoint security", () => {
  const app = createApp();
  const hospitalId = "11111111-1111-4111-8111-111111111111";
  const id = "22222222-2222-4222-8222-222222222222";

  it.each([
    ["POST", "/hms/api/billing/charge-sheets/search"],
    ["POST", "/hms/api/billing/service-versions/search"],
    ["GET", `/hms/api/billing/charge-sheets/${id}`],
    ["POST", "/hms/api/billing/charge-sheets"],
    ["PUT", `/hms/api/billing/charge-sheets/${id}`],
    ["PATCH", `/hms/api/billing/charge-sheets/${id}/submit`],
    ["PATCH", `/hms/api/billing/charge-sheets/${id}/verify`],
    ["PATCH", `/hms/api/billing/charge-sheets/${id}/post`],
    ["DELETE", `/hms/api/billing/charge-sheets/${id}`]
  ])("rejects unauthenticated %s %s", async (method, path) => {
    const agent = request(app);
    const response =
      method === "GET"
        ? await agent.get(path).set("X-Hospital-Id", hospitalId)
        : method === "PUT"
          ? await agent.put(path).set("X-Hospital-Id", hospitalId).send({})
          : method === "PATCH"
            ? await agent.patch(path).set("X-Hospital-Id", hospitalId).send({})
            : method === "DELETE"
              ? await agent.delete(path).set("X-Hospital-Id", hospitalId).send({})
              : await agent.post(path).set("X-Hospital-Id", hospitalId).send({});

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });
});
