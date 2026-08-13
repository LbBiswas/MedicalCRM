import request from "supertest";
import { createApp } from "../../src/app";

interface ErrorBody {
  readonly success: boolean;
}

describe("billing invoice protected endpoint security", () => {
  const app = createApp();
  const hospitalId = "11111111-1111-4111-8111-111111111111";
  const id = "22222222-2222-4222-8222-222222222222";

  it.each([
    ["POST", "/hms/api/billing/invoices/search"],
    ["GET", `/hms/api/billing/invoices/${id}`],
    ["POST", "/hms/api/billing/invoices/from-charge-sheet"],
    ["PATCH", `/hms/api/billing/invoices/${id}/cancel`],
    ["PATCH", `/hms/api/billing/invoices/${id}/void`]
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
});
