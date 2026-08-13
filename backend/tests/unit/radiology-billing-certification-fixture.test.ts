import {
  buildRadiologyBillingCertificationConfigurationValue,
  RADIOLOGY_BILLING_CERTIFICATION_FIXTURE,
  type RadiologyBillingFixtureMappingEntry
} from "../../src/modules/radiology/radiology-billing-certification-fixture";

function mapping(
  overrides: Partial<RadiologyBillingFixtureMappingEntry> = {}
): RadiologyBillingFixtureMappingEntry {
  return {
    configurationKey: RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.preferredRadiologyServiceNumber,
    radiologyServiceNumber: RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.preferredRadiologyServiceNumber,
    billingServiceId: "billing-service-id",
    billingServiceVersionId: "billing-service-version-id",
    serviceVersionId: "billing-service-version-id",
    businessIdentifier: RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.billingServiceCode,
    status: "ACTIVE",
    effectiveFrom: RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.effectiveFrom,
    effectiveTo: RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.effectiveTo,
    priority: 0,
    fixturePurpose: "Sprint8_3C_3A Radiology Service Charge browser QA certification",
    ...overrides
  };
}

describe("Radiology billing certification fixture", () => {
  it("uses a radiology-specific billing service and not consultation or generic QA fallback naming", () => {
    expect(RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.billingServiceCode).toBe("RAD-QA-FIXTURE");
    expect(RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.billingServiceName).toBe(
      "Radiology Service Billing QA Fixture"
    );
    expect(RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.billingServiceName).not.toMatch(/consultation/i);
    expect(RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.billingServiceName).not.toMatch(
      /charge sheet validation/i
    );
  });

  it("declares a deterministic approved-version-compatible price and currency", () => {
    expect(RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.price).toBe("2500.00");
    expect(RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.currencyCode).toBe("INR");
    expect(RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.billingServiceVersionNumber).toBe(1);
    expect(RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.effectiveFrom).toBe("2026-01-01");
    expect(RADIOLOGY_BILLING_CERTIFICATION_FIXTURE.effectiveTo).toBeNull();
  });

  it("adds a single explicit active mapping for the selected radiology service", () => {
    const result = buildRadiologyBillingCertificationConfigurationValue(undefined, mapping());

    expect(result.mappings).toHaveLength(1);
    expect(result.mappings[0]).toMatchObject({
      configurationKey: "RSV2026000001",
      radiologyServiceNumber: "RSV2026000001",
      billingServiceVersionId: "billing-service-version-id",
      serviceVersionId: "billing-service-version-id",
      businessIdentifier: "RAD-QA-FIXTURE",
      status: "ACTIVE",
      priority: 0
    });
  });

  it("is idempotent for the same radiology service mapping", () => {
    const first = buildRadiologyBillingCertificationConfigurationValue(undefined, mapping());
    const second = buildRadiologyBillingCertificationConfigurationValue(
      first,
      mapping({
        billingServiceVersionId: "billing-service-version-id-2",
        serviceVersionId: "billing-service-version-id-2"
      })
    );

    expect(second.mappings).toHaveLength(1);
    expect(second.mappings[0]?.billingServiceVersionId).toBe("billing-service-version-id-2");
  });

  it("preserves unrelated mappings while replacing only the fixture service mapping", () => {
    const unrelated = mapping({
      configurationKey: "RSV2026000099",
      radiologyServiceNumber: "RSV2026000099",
      billingServiceId: "other-billing-service-id",
      billingServiceVersionId: "other-version-id",
      serviceVersionId: "other-version-id",
      businessIdentifier: "RAD-OTHER"
    });
    const current = {
      mappings: [
        unrelated,
        mapping({ billingServiceVersionId: "old-version-id", serviceVersionId: "old-version-id" })
      ]
    };

    const result = buildRadiologyBillingCertificationConfigurationValue(current, mapping());

    expect(result.mappings).toHaveLength(2);
    expect(
      result.mappings.find((entry) => entry.radiologyServiceNumber === "RSV2026000099")
    ).toEqual(unrelated);
    expect(
      result.mappings.find((entry) => entry.radiologyServiceNumber === "RSV2026000001")
        ?.serviceVersionId
    ).toBe("billing-service-version-id");
  });
});
