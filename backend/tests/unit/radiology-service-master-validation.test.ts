import {
  createRadiologyServiceCategorySchema,
  createRadiologyServiceSchema,
  radiologyServiceIdentifierParamsSchema,
  searchRadiologyServiceCategoriesSchema,
  searchRadiologyServicesSchema,
  updateRadiologyServiceSchema
} from "../../src/modules/radiology/radiology-service-master.validators";

const uuid = "11111111-1111-4111-8111-111111111111";

describe("Radiology service master validation", () => {
  it("accepts a valid radiology service category", () => {
    const result = createRadiologyServiceCategorySchema.parse({
      businessCode: "XRAY",
      name: "X-Ray",
      description: "Plain radiography"
    });

    expect(result.businessCode).toBe("XRAY");
  });

  it("normalizes service category business codes", () => {
    const result = createRadiologyServiceCategorySchema.parse({
      businessCode: "xray",
      name: "X-Ray"
    });

    expect(result.businessCode).toBe("XRAY");
  });

  it("accepts a valid clinical radiology service without pricing fields", () => {
    const result = createRadiologyServiceSchema.parse({
      serviceName: "Chest X-Ray PA View",
      categoryId: uuid,
      estimatedDurationMinutes: 15,
      turnaroundTimeMinutes: 120,
      requiresConsent: false,
      defaultPriority: "ROUTINE"
    });

    expect(result.serviceName).toBe("Chest X-Ray PA View");
    expect(result).not.toHaveProperty("price");
  });

  it("rejects an invalid age range", () => {
    expect(() =>
      createRadiologyServiceSchema.parse({
        serviceName: "Pediatric Ultrasound",
        categoryId: uuid,
        minAgeYears: 18,
        maxAgeYears: 5
      })
    ).toThrow();
  });

  it("requires expectedVersion for service updates", () => {
    expect(() =>
      updateRadiologyServiceSchema.parse({
        serviceName: "Updated Service"
      })
    ).toThrow();
  });

  it("accepts governed service master search payloads", () => {
    expect(
      searchRadiologyServicesSchema.parse({
        page: 0,
        size: 20,
        sortBy: "displayOrder",
        sortDirection: "asc"
      }).size
    ).toBe(20);
    expect(
      searchRadiologyServiceCategoriesSchema.parse({
        page: 0,
        size: 20,
        sortBy: "name",
        sortDirection: "asc"
      }).sortBy
    ).toBe("name");
  });

  it("accepts radiology service number route identifiers", () => {
    expect(radiologyServiceIdentifierParamsSchema.parse({ id: "RSV2026000003" }).id).toBe(
      "RSV2026000003"
    );
    expect(radiologyServiceIdentifierParamsSchema.parse({ id: uuid }).id).toBe(uuid);
  });

  it("rejects non-service business identifiers for radiology service detail routes", () => {
    expect(() => radiologyServiceIdentifierParamsSchema.parse({ id: "PAT20260010" })).toThrow();
  });
});
