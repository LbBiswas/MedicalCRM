import { labOrderNumberParamsSchema } from "../../src/modules/laboratory/laboratory.validators";

describe("laboratory business identifier validation", () => {
  it("accepts lab order business number route params", () => {
    const result = labOrderNumberParamsSchema.parse({ orderNumber: "LAB2026000001" });

    expect(result.orderNumber).toBe("LAB2026000001");
  });

  it("rejects unsafe lab order business number route params", () => {
    const result = labOrderNumberParamsSchema.safeParse({ orderNumber: "../LAB2026000001" });

    expect(result.success).toBe(false);
  });
});
