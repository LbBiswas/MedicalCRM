import { BusinessRuleError, ConflictError } from "../../src/shared/errors/app-error";
import { RADIOLOGY_ORDER_STATUS } from "../../src/modules/radiology/radiology.constants";
import { RadiologyService } from "../../src/modules/radiology/radiology.service";

const context = { hospitalId: "hospital-1", actorUserId: "user-1" };

function createOrder(overrides: Record<string, unknown> = {}) {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    hospitalId: context.hospitalId,
    orderNumber: "RAD2026000001",
    patientId: "patient-1",
    doctorId: null,
    departmentId: null,
    appointmentId: null,
    encounterId: null,
    pfaId: null,
    status: RADIOLOGY_ORDER_STATUS.ORDERED,
    sourceType: null,
    sourceReference: null,
    priority: "ROUTINE",
    orderDate: new Date(),
    scheduledAt: null,
    imagingStartedAt: null,
    imagingCompletedAt: null,
    resultPendingAt: null,
    approvedAt: null,
    notes: null,
    cancellationReason: null,
    cancelledAt: null,
    rejectionReason: null,
    repeatReason: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    createdBy: context.actorUserId,
    updatedBy: null,
    deletedBy: null,
    cancelledBy: null,
    version: 1,
    patient: null,
    doctor: null,
    items: [],
    ...overrides
  };
}

function createRadiologyOrderItem(overrides: Record<string, unknown> = {}) {
  return {
    id: "item-1",
    radiologyOrderId: "order-1",
    radiologyTestId: null,
    radiologyServiceId: "service-1",
    lineNumber: 1,
    status: RADIOLOGY_ORDER_STATUS.RESULT_APPROVED,
    priceSnapshot: 3500 as never,
    testCodeSnapshot: "RSV2026000001",
    testNameSnapshot: "CT Brain",
    categorySnapshot: "CT",
    serviceNumberSnapshot: "RSV2026000001",
    serviceNameSnapshot: "CT Brain",
    serviceCategorySnapshot: "CT",
    clinicalDescriptionSnapshot: null,
    preparationInstructionsSnapshot: null,
    estimatedDurationMinutesSnapshot: 20,
    modalitySnapshot: null,
    bodyPartSnapshot: null,
    imagingStartedAt: null,
    imagingCompletedAt: null,
    resultPendingAt: null,
    approvedAt: new Date("2026-08-10T10:15:00.000Z"),
    cancellationReason: null,
    cancelledAt: null,
    cancelledBy: null,
    rejectionReason: null,
    repeatReason: null,
    updatedBy: context.actorUserId,
    createdAt: new Date("2026-08-10T09:00:00.000Z"),
    updatedAt: new Date("2026-08-10T10:15:00.000Z"),
    version: 2,
    radiologyOrder: {
      id: "order-1",
      hospitalId: context.hospitalId,
      patientId: "patient-1",
      departmentId: "department-1",
      orderNumber: "RAD2026000001",
      status: RADIOLOGY_ORDER_STATUS.RESULT_APPROVED,
      version: 2,
      deletedAt: null
    },
    ...overrides
  };
}

function createRadiologyResult(overrides: Record<string, unknown> = {}) {
  return {
    id: "result-1",
    radiologyOrderItemId: "item-1",
    resultText: "Normal study",
    resultJson: null,
    findings: "No acute findings",
    impression: "Normal",
    recommendation: null,
    enteredBy: context.actorUserId,
    approvedBy: null,
    approvedAt: null,
    approvalNotes: null,
    publishedAt: null,
    createdAt: new Date("2026-08-10T09:30:00.000Z"),
    updatedAt: new Date("2026-08-10T09:30:00.000Z"),
    deletedAt: null,
    updatedBy: null,
    version: 1,
    radiologyOrderItem: {
      id: "item-1",
      status: RADIOLOGY_ORDER_STATUS.RESULT_PENDING,
      version: 1,
      radiologyOrder: {
        id: "order-1",
        hospitalId: context.hospitalId,
        status: RADIOLOGY_ORDER_STATUS.RESULT_PENDING,
        version: 1,
        deletedAt: null
      }
    },
    ...overrides
  };
}

function createRepository(overrides: Record<string, unknown> = {}) {
  return {
    searchRadiologyTests: jest.fn(),
    findRadiologyTestById: jest.fn(),
    findRadiologyTestByCode: jest.fn().mockResolvedValue(null),
    createRadiologyTest: jest.fn(),
    updateRadiologyTest: jest.fn(),
    findRadiologyTestsByIds: jest.fn().mockResolvedValue([
      {
        id: "test-1",
        active: true,
        price: 100,
        testCode: "XR001",
        name: "Chest X-Ray",
        categoryCode: "XRAY",
        modality: "X-Ray",
        bodyPart: "Chest"
      }
    ]),
    findRadiologyServicesByIds: jest.fn().mockResolvedValue([
      {
        id: "service-1",
        hospitalId: context.hospitalId,
        serviceNumber: "RAD-SVC-000001",
        serviceName: "Chest X-Ray",
        clinicalDescription: "Chest imaging",
        preparationInstructions: "No preparation",
        estimatedDurationMinutes: 15,
        requiresContrast: false,
        requiresFasting: false,
        requiresConsent: false,
        defaultPriority: "ROUTINE",
        defaultNotes: null,
        active: true,
        status: "ACTIVE",
        category: { categoryNumber: "RAD-CAT-000001", businessCode: "XRAY", name: "X-Ray" }
      }
    ]),
    createRadiologyOrder: jest.fn().mockResolvedValue(createOrder()),
    createRadiologyOrderFromServices: jest.fn().mockResolvedValue(createOrder()),
    findRadiologyOrderById: jest.fn(),
    findRadiologyOrderByNumber: jest.fn(),
    searchRadiologyOrders: jest.fn(),
    updateRadiologyOrder: jest.fn(),
    updateRadiologyOrderItemsForOrder: jest.fn().mockResolvedValue({ count: 1 }),
    findRadiologyOrderItemById: jest.fn(),
    updateRadiologyOrderItem: jest.fn(),
    findPatientChargeBySourceReference: jest.fn(),
    findRadiologyBillingConfiguration: jest.fn(),
    findApprovedBillingServiceVersionAt: jest.fn(),
    createRadiologyResult: jest.fn(),
    updateRadiologyResult: jest.fn(),
    findRadiologyResultById: jest.fn(),
    findRadiologyResultByOrderItemId: jest.fn(),
    searchPatientRadiologyHistory: jest.fn(),
    ...overrides
  };
}

function createBillingMapping(overrides: Record<string, unknown> = {}) {
  return {
    getMapping: jest.fn().mockResolvedValue({
      radiologyServiceNumber: "RAD-SVC-000001",
      radiologyServiceName: "Chest X-Ray",
      billingServiceCode: "BILL-RAD-CERT-2026-01",
      billingServiceName: "Radiology Enterprise Certification QA",
      billingServiceVersion: "v1",
      status: "ACTIVE",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      price: 3500,
      amount: 3500,
      currencyCode: "INR",
      unit: "EACH",
      billingServiceVersionNumber: 1,
      asOf: "2026-08-10T00:00:00.000Z",
      resolvedAt: "2026-08-10T00:00:00.000Z",
      tax: null,
      discountRule: null,
      configurationStatus: "ACTIVE",
      mappingState: "CONFIGURED",
      resolutionStatus: "RESOLVED",
      version: 1,
      ...overrides
    })
  };
}

function createService(repository = createRepository(), billingMapping = createBillingMapping()) {
  const chargeAutomation = {
    provisionForApprovedResultItem: jest.fn().mockResolvedValue({ status: "created" })
  };
  return new RadiologyService(
    () => repository,
    { generate: jest.fn().mockResolvedValue("RAD2026000001") },
    {
      patients: { findById: jest.fn().mockResolvedValue({ id: "patient-1", status: "active" }) },
      doctors: { findById: jest.fn() },
      departments: { findById: jest.fn() },
      encounters: { findById: jest.fn() }
    },
    async (operation) => operation({} as never),
    undefined,
    chargeAutomation,
    billingMapping
  );
}

function createServiceWithIdentifierResolver(
  repository = createRepository(),
  identifierResolver: { resolvePatientId: jest.Mock }
) {
  return new RadiologyService(
    () => repository,
    { generate: jest.fn().mockResolvedValue("RAD2026000001") },
    {
      patients: {
        findById: jest.fn().mockResolvedValue({ id: "patient-uuid-1", status: "active" })
      },
      doctors: { findById: jest.fn() },
      departments: { findById: jest.fn() },
      encounters: { findById: jest.fn() }
    },
    async (operation) => operation({} as never),
    identifierResolver,
    undefined,
    createBillingMapping()
  );
}

describe("RadiologyService", () => {
  it("creates a radiology order with generated business identifier", async () => {
    const repository = createRepository();
    const billingMapping = createBillingMapping();
    const service = createService(repository, billingMapping);

    const result = await service.createRadiologyOrder(context, {
      patientId: "patient-1",
      items: [{ radiologyServiceId: "service-1", lineNumber: 1 }]
    });

    expect(result.orderNumber).toBe("RAD2026000001");
    expect(repository.createRadiologyOrderFromServices).toHaveBeenCalledTimes(1);
    expect(billingMapping.getMapping).toHaveBeenCalledTimes(1);
    expect(repository.createRadiologyOrderFromServices).toHaveBeenCalledWith(
      expect.objectContaining({
        items: [
          expect.objectContaining({
            radiologyServiceId: "service-1",
            priceSnapshot: 3500
          })
        ]
      })
    );
  });

  it("rejects radiology order creation when billing mapping is missing", async () => {
    const repository = createRepository();
    const service = createService(
      repository,
      createBillingMapping({
        amount: null,
        price: null,
        status: "PENDING_CONFIGURATION",
        mappingState: "PENDING_CONFIGURATION",
        resolutionStatus: "PENDING_CONFIGURATION"
      })
    );

    await expect(
      service.createRadiologyOrder(context, {
        patientId: "patient-1",
        items: [{ radiologyServiceId: "service-1", lineNumber: 1 }]
      })
    ).rejects.toThrow("Radiology billing service version mapping is required");
    expect(repository.createRadiologyOrderFromServices).not.toHaveBeenCalled();
  });

  it("ignores client-provided price tampering and persists the resolved mapped amount", async () => {
    const repository = createRepository();
    const service = createService(repository, createBillingMapping({ amount: 3500, price: 3500 }));

    await service.createRadiologyOrder(context, {
      patientId: "patient-1",
      items: [
        { radiologyServiceId: "service-1", lineNumber: 1, price: 1, serviceCharge: 999999 } as never
      ]
    });

    expect(repository.createRadiologyOrderFromServices).toHaveBeenCalledWith(
      expect.objectContaining({
        items: [
          expect.objectContaining({
            priceSnapshot: 3500
          })
        ]
      })
    );
  });

  it("rejects duplicate radiology services in one order", async () => {
    const service = createService();

    await expect(
      service.createRadiologyOrder(context, {
        patientId: "patient-1",
        items: [
          { radiologyServiceId: "service-1", lineNumber: 1 },
          { radiologyServiceId: "service-1", lineNumber: 2 }
        ]
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("rejects invalid lifecycle transitions", async () => {
    const repository = createRepository({
      findRadiologyOrderById: jest.fn().mockResolvedValue({
        id: "11111111-1111-4111-8111-111111111111",
        status: RADIOLOGY_ORDER_STATUS.ORDERED,
        version: 1
      })
    });
    const service = createService(repository);

    await expect(
      service.updateRadiologyOrderStatus(context, "order-1", {
        status: RADIOLOGY_ORDER_STATUS.RESULT_APPROVED,
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("loads a radiology order by business order number", async () => {
    const repository = createRepository({
      findRadiologyOrderByNumber: jest.fn().mockResolvedValue(createOrder())
    });
    const service = createService(repository);

    const result = await service.getRadiologyOrder(context, "RAD2026000001");

    expect(result.orderNumber).toBe("RAD2026000001");
    expect(repository.findRadiologyOrderByNumber).toHaveBeenCalledWith(
      context.hospitalId,
      "RAD2026000001"
    );
    expect(repository.findRadiologyOrderById).not.toHaveBeenCalled();
  });

  it("synchronizes matching order items when parent order status changes", async () => {
    const orderId = "11111111-1111-4111-8111-111111111111";
    const repository = createRepository({
      findRadiologyOrderById: jest.fn().mockResolvedValue(createOrder({ id: orderId })),
      updateRadiologyOrder: jest
        .fn()
        .mockResolvedValue(
          createOrder({ id: orderId, status: RADIOLOGY_ORDER_STATUS.SCHEDULED, version: 2 })
        )
    });
    const service = createService(repository);

    const result = await service.updateRadiologyOrderStatus(context, orderId, {
      status: RADIOLOGY_ORDER_STATUS.SCHEDULED,
      expectedVersion: 1
    });

    expect(result.status).toBe(RADIOLOGY_ORDER_STATUS.SCHEDULED);
    expect(repository.updateRadiologyOrderItemsForOrder).toHaveBeenCalledWith(
      orderId,
      RADIOLOGY_ORDER_STATUS.ORDERED,
      expect.objectContaining({
        status: RADIOLOGY_ORDER_STATUS.SCHEDULED,
        updatedBy: context.actorUserId
      })
    );
  });

  it("synchronizes matching order items when parent order is cancelled", async () => {
    const orderId = "11111111-1111-4111-8111-111111111111";
    const repository = createRepository({
      findRadiologyOrderById: jest.fn().mockResolvedValue(createOrder({ id: orderId })),
      updateRadiologyOrder: jest
        .fn()
        .mockResolvedValue(
          createOrder({
            id: orderId,
            status: RADIOLOGY_ORDER_STATUS.CANCELLED,
            version: 2,
            cancellationReason: "Patient request"
          })
        )
    });
    const service = createService(repository);

    const result = await service.cancelRadiologyOrder(context, orderId, {
      cancellationReason: "Patient request",
      expectedVersion: 1
    });

    expect(result.status).toBe(RADIOLOGY_ORDER_STATUS.CANCELLED);
    expect(repository.updateRadiologyOrderItemsForOrder).toHaveBeenCalledWith(
      orderId,
      RADIOLOGY_ORDER_STATUS.ORDERED,
      expect.objectContaining({
        status: RADIOLOGY_ORDER_STATUS.CANCELLED,
        cancellationReason: "Patient request",
        updatedBy: context.actorUserId
      })
    );
  });

  it("resolves patient radiology history business patient number before repository access", async () => {
    const repository = createRepository({
      searchPatientRadiologyHistory: jest.fn().mockResolvedValue({ content: [], totalElements: 0 })
    });
    const identifierResolver = {
      resolvePatientId: jest.fn().mockResolvedValue({
        id: "patient-uuid-1",
        identifier: "PAT20260010",
        type: "PATIENT",
        resolvedBy: "BUSINESS_IDENTIFIER"
      })
    };
    const service = createServiceWithIdentifierResolver(repository, identifierResolver);

    const result = await service.getPatientRadiologyHistory(context, {
      patientId: "PAT20260010",
      page: 0,
      size: 20,
      sortBy: "approvedAt",
      sortDirection: "desc"
    });

    expect(result.totalElements).toBe(0);
    expect(identifierResolver.resolvePatientId).toHaveBeenCalledWith(
      context.hospitalId,
      "PAT20260010"
    );
    expect(repository.searchPatientRadiologyHistory).toHaveBeenCalledWith(
      expect.objectContaining({
        hospitalId: context.hospitalId,
        patientId: "patient-uuid-1"
      })
    );
  });

  it("triggers radiology charge automation after result approval", async () => {
    const approvedAt = new Date("2026-08-10T10:15:00.000Z");
    const approvedResult = createRadiologyResult({
      approvedBy: context.actorUserId,
      approvedAt,
      publishedAt: approvedAt,
      version: 2
    });
    const approvedItem = createRadiologyOrderItem();
    const repository = createRepository({
      findRadiologyResultById: jest.fn().mockResolvedValue(createRadiologyResult()),
      updateRadiologyResult: jest.fn().mockResolvedValue(approvedResult),
      updateRadiologyOrderItem: jest.fn().mockResolvedValue(approvedItem),
      updateRadiologyOrder: jest
        .fn()
        .mockResolvedValue(createOrder({ status: RADIOLOGY_ORDER_STATUS.RESULT_APPROVED })),
      findRadiologyOrderItemById: jest.fn().mockResolvedValue(approvedItem)
    });
    const chargeAutomation = {
      provisionForApprovedResultItem: jest.fn().mockResolvedValue({ status: "created" })
    };
    const service = new RadiologyService(
      () => repository,
      { generate: jest.fn().mockResolvedValue("RAD2026000001") },
      {
        patients: { findById: jest.fn().mockResolvedValue({ id: "patient-1", status: "active" }) },
        doctors: { findById: jest.fn() },
        departments: { findById: jest.fn() },
        encounters: { findById: jest.fn() }
      },
      async (operation) => operation({} as never),
      undefined,
      chargeAutomation
    );

    const result = await service.approveRadiologyResult(context, "result-1", {
      expectedVersion: 1
    });

    expect(result.approvedAt).toBe(approvedAt.toISOString());
    expect(chargeAutomation.provisionForApprovedResultItem).toHaveBeenCalledWith(
      context,
      approvedItem,
      approvedAt
    );
  });
});
