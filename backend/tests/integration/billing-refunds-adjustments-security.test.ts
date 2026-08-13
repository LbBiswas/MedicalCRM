import request from "supertest";
import { createApp } from "../../src/app";

interface ErrorBody {
  readonly success: boolean;
}

describe("billing refund and adjustment protected endpoint security", () => {
  const app = createApp();
  const hospitalId = "11111111-1111-4111-8111-111111111111";
  const id = "22222222-2222-4222-8222-222222222222";

  it.each([
    ["POST", "/hms/api/billing/refunds/search"],
    ["GET", `/hms/api/billing/refunds/${id}`],
    ["POST", "/hms/api/billing/refunds"],
    ["POST", "/hms/api/billing/adjustments/search"],
    ["GET", `/hms/api/billing/adjustments/${id}`],
    ["POST", "/hms/api/billing/adjustments"]
  ])("rejects unauthenticated %s %s", async (method, path) => {
    const agent = request(app);
    const response =
      method === "GET"
        ? await agent.get(path).set("X-Hospital-Id", hospitalId)
        : await agent.post(path).set("X-Hospital-Id", hospitalId).send({});

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });
});
