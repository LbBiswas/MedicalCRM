import request from "supertest";
import { createApp } from "../../src/app";

interface ErrorBody {
  readonly success: boolean;
}

describe("Sprint 5B laboratory protected endpoint security", () => {
  const app = createApp();
  const hospitalId = "11111111-1111-4111-8111-111111111111";
  const id = "66666666-6666-4666-8666-666666666666";

  it.each([
    ["GET", `/hms/api/patients/${id}/lab-results`],
    ["GET", "/hms/api/lab-orders/number/LAB2026000001"],
    ["GET", `/hms/api/lab-results/${id}`],
    ["POST", `/hms/api/lab-order-items/${id}/results`],
    ["PUT", `/hms/api/lab-results/${id}`],
    ["POST", `/hms/api/lab-results/${id}/verify`]
  ])("rejects unauthenticated %s %s", async (method, path) => {
    const agent = request(app);
    const response =
      method === "GET"
        ? await agent.get(path).set("X-Hospital-Id", hospitalId)
        : method === "PUT"
          ? await agent.put(path).set("X-Hospital-Id", hospitalId).send({})
          : await agent.post(path).set("X-Hospital-Id", hospitalId).send({});

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });

  it("does not validate patient lab history query before authentication", async () => {
    const response = await request(app)
      .get(`/hms/api/patients/${id}/lab-results?size=0&sortBy=enteredBy`)
      .set("X-Hospital-Id", hospitalId);

    expect(response.status).toBe(401);
    expect((response.body as ErrorBody).success).toBe(false);
  });
});
