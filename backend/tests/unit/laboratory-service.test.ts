import type {
  Encounter,
  LabOrder,
  LabOrderItem,
  LabResult,
  LabTest,
  Patient,
  Prisma
} from "@prisma/client";
import type { TransactionClient } from "../../src/database/transaction";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../src/shared/errors/app-error";
import {
  LAB_ORDER_STATUS,
  LAB_PRIORITY,
  LAB_TEST_CATEGORY
} from "../../src/modules/laboratory/laboratory.constants";
import { LaboratoryService } from "../../src/modules/laboratory/laboratory.service";
import type {
  LaboratoryRepository,
  LabOrderItemWithOrder
} from "../../src/modules/laboratory/laboratory.repository.interface";
import type { LaboratoryServiceContext } from "../../src/modules/laboratory/laboratory.types";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const otherHospitalId = "22222222-2222-4222-8222-222222222222";
const labTestId = "33333333-3333-4333-8333-333333333333";
const departmentId = "44444444-4444-4444-8444-444444444444";
const userId = "55555555-5555-4555-8555-555555555555";
const patientId = "66666666-6666-4666-8666-666666666666";
const doctorId = "77777777-7777-4777-8777-777777777777";
const encounterId = "88888888-8888-4888-8888-888888888888";
const labOrderId = "99999999-9999-4999-8999-999999999999";

const context: LaboratoryServiceContext = {
  actorUserId: userId,
  hospitalId
};

function decimal(value: number): LabTest["price"] {
  return value as unknown as LabTest["price"];
}

function labTest(overrides: Partial<LabTest> = {}): LabTest {
  return {
    id: labTestId,
    hospitalId,
    testCode: "CBC",
    name: "Complete Blood Count",
    categoryCode: LAB_TEST_CATEGORY.BLOOD,
    description: null,
    price: decimal(250),
    durationMinutes: null,
    preparation: null,
    departmentId: null,
    active: true,
    createdAt: new Date("2026-07-20T09:00:00.000Z"),
    updatedAt: new Date("2026-07-20T09:00:00.000Z"),
    deletedAt: null,
    createdBy: userId,
    updatedBy: null,
    deletedBy: null,
    version: 1,
    ...overrides
  };
}

function patient(overrides: Partial<Patient> = {}): Patient {
  return {
    id: patientId,
    hospitalId,
    patientId: "PAT20260001",
    firstName: "Ani",
    lastName: "Test",
    email: null,
    phone: "9999999999",
    dateOfBirth: new Date("1990-01-01T00:00:00.000Z"),
    genderCode: "M",
    address: null,
    emergencyContact: null,
    emergencyPhone: null,
    bloodTypeCode: null,
    allergies: null,
    medicalHistory: null,
    status: "active",
    createdAt: new Date("2026-07-20T09:00:00.000Z"),
    updatedAt: new Date("2026-07-20T09:00:00.000Z"),
    deletedAt: null,
    createdBy: userId,
    updatedBy: null,
    ...overrides
  };
}

function encounter(overrides: Partial<Encounter> = {}): Encounter {
  return {
    id: encounterId,
    hospitalId,
    encounterNumber: "ENC20260001",
    patientId,
    doctorId,
    appointmentId: null,
    encounterType: "OPD",
    status: "open",
    startedAt: new Date("2026-07-20T09:00:00.000Z"),
    closedAt: null,
    chiefComplaint: null,
    createdAt: new Date("2026-07-20T09:00:00.000Z"),
    updatedAt: new Date("2026-07-20T09:00:00.000Z"),
    ...overrides
  };
}

function labOrderItem(overrides: Partial<LabOrderItem> = {}): LabOrderItem {
  return {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    labOrderId,
    labTestId,
    lineNumber: 1,
    status: LAB_ORDER_STATUS.ORDERED,
    priceSnapshot: decimal(250),
    testCodeSnapshot: "CBC",
    testNameSnapshot: "Complete Blood Count",
    categorySnapshot: LAB_TEST_CATEGORY.BLOOD,
    sampleRequired: true,
    sampleCollectedAt: null,
    sampleCollectedById: null,
    sampleReceivedAt: null,
    sampleReceivedById: null,
    testingStartedAt: null,
    completedAt: null,
    cancellationReason: null,
    cancelledAt: null,
    cancelledBy: null,
    updatedBy: null,
    createdAt: new Date("2026-07-20T09:00:00.000Z"),
    updatedAt: new Date("2026-07-20T09:00:00.000Z"),
    version: 1,
    ...overrides
  };
}

function labOrderItemWithOrder(overrides: Partial<LabOrderItem> = {}) {
  return {
    ...labOrderItem(overrides),
    labOrder: {
      id: labOrderId,
      hospitalId,
      patientId,
      orderNumber: "LAB2026000001",
      status: LAB_ORDER_STATUS.ORDERED,
      deletedAt: null
    },
    labTest: {
      id: labTestId,
      testCode: "CBC",
      departmentId
    }
  };
}

function labResult(overrides: Partial<LabResult> = {}): LabResult {
  return {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    labOrderItemId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    resultText: "Normal",
    resultJson: null,
    abnormalFlag: false,
    referenceRange: null,
    unit: null,
    interpretation: null,
    fileId: null,
    enteredBy: userId,
    updatedBy: null,
    verifiedBy: null,
    verifiedAt: null,
    verificationNotes: null,
    publishedAt: null,
    deletedBy: null,
    deletedAt: null,
    createdAt: new Date("2026-07-20T11:00:00.000Z"),
    updatedAt: new Date("2026-07-20T11:00:00.000Z"),
    version: 1,
    ...overrides
  };
}

function labResultWithOrderItem(overrides: Partial<LabResult> = {}) {
  return {
    ...labResult(overrides),
    labOrderItem: {
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      status: LAB_ORDER_STATUS.COMPLETED,
      labOrder: {
        id: labOrderId,
        hospitalId,
        status: LAB_ORDER_STATUS.COMPLETED,
        deletedAt: null
      }
    }
  };
}

function patientLabHistoryRecord(overrides: Partial<LabResult> = {}) {
  return {
    ...labResult({
      verifiedAt: new Date("2026-07-20T12:00:00.000Z"),
      publishedAt: new Date("2026-07-20T12:05:00.000Z"),
      ...overrides
    }),
    labOrderItem: {
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      testCodeSnapshot: "CBC",
      testNameSnapshot: "Complete Blood Count",
      categorySnapshot: LAB_TEST_CATEGORY.BLOOD,
      labOrder: {
        id: labOrderId,
        orderNumber: "LAB2026000001",
        orderDate: new Date("2026-07-20T09:00:00.000Z"),
        doctor: { id: doctorId, doctorCode: "DOC001", firstName: "Doc", lastName: "One" }
      }
    }
  };
}

function labOrder(overrides: Partial<LabOrder> = {}) {
  return {
    id: labOrderId,
    hospitalId,
    orderNumber: "LAB2026000001",
    patientId,
    doctorId,
    encounterId: null,
    status: LAB_ORDER_STATUS.ORDERED,
    sourceType: null,
    sourceReference: null,
    priority: LAB_PRIORITY.ROUTINE,
    orderDate: new Date("2026-07-20T09:00:00.000Z"),
    scheduledAt: null,
    sampleCollectedAt: null,
    sampleReceivedAt: null,
    testingStartedAt: null,
    completedAt: null,
    publishedAt: null,
    notes: null,
    cancellationReason: null,
    cancelledAt: null,
    cancelledBy: null,
    createdBy: userId,
    updatedBy: null,
    deletedBy: null,
    createdAt: new Date("2026-07-20T09:00:00.000Z"),
    updatedAt: new Date("2026-07-20T09:00:00.000Z"),
    deletedAt: null,
    version: 1,
    items: [labOrderItem()],
    patient: { id: patientId, patientId: "PAT20260001", firstName: "Ani", lastName: "Test" },
    doctor: { id: doctorId, doctorCode: "DOC001", firstName: "Doc", lastName: "One" },
    ...overrides
  };
}

function repositoryMock(
  overrides: Partial<Record<keyof LaboratoryRepository, jest.Mock>> = {}
): jest.Mocked<LaboratoryRepository> {
  return {
    createLabTest: jest.fn().mockResolvedValue(labTest()),
    updateLabTest: jest.fn().mockResolvedValue(labTest({ version: 2 })),
    findLabTestById: jest.fn().mockResolvedValue(labTest()),
    findLabTestByCode: jest.fn().mockResolvedValue(null),
    findLabTestsByIds: jest.fn().mockResolvedValue([labTest()]),
    searchLabTests: jest.fn().mockResolvedValue({ content: [labTest()], totalElements: 1 }),
    createLabOrder: jest.fn().mockResolvedValue(labOrder()),
    updateLabOrder: jest.fn().mockResolvedValue(labOrder({ version: 2 })),
    findLabOrderById: jest.fn().mockResolvedValue(labOrder()),
    findLabOrderByNumber: jest.fn().mockResolvedValue(labOrder()),
    searchLabOrders: jest.fn().mockResolvedValue({ content: [labOrder()], totalElements: 1 }),
    findLabOrderItemById: jest.fn().mockResolvedValue(labOrderItemWithOrder()),
    updateLabOrderItem: jest.fn(),
    findPatientChargeBySourceReference: jest.fn().mockResolvedValue(null),
    findActiveBillingConfigurations: jest.fn().mockResolvedValue([]),
    findApprovedBillingServiceVersion: jest.fn().mockResolvedValue(null),
    createLabResult: jest.fn().mockResolvedValue(labResult()),
    updateLabResult: jest.fn(),
    findLabResultById: jest.fn().mockResolvedValue(labResultWithOrderItem()),
    findLabResultByOrderItemId: jest.fn().mockResolvedValue(null),
    searchPatientLabHistory: jest
      .fn()
      .mockResolvedValue({ content: [patientLabHistoryRecord()], totalElements: 1 }),
    ...overrides
  };
}

function serviceFixture(
  repository = repositoryMock(),
  department: { readonly id: string } | null = { id: departmentId }
) {
  const references = {
    departments: {
      findById: jest.fn().mockResolvedValue(department)
    },
    patients: {
      findById: jest.fn().mockResolvedValue(patient())
    },
    doctors: {
      findById: jest.fn().mockResolvedValue({ id: doctorId, active: true })
    },
    encounters: {
      findById: jest.fn().mockResolvedValue(encounter())
    }
  };
  const repositoryFactory = jest.fn().mockReturnValue(repository);
  const numberGenerator = {
    generate: jest.fn().mockResolvedValue("LAB2026000001")
  };
  const transactionSpy = jest.fn();
  const transactionClient = {} as TransactionClient;
  const transactionRunner = async <TResult>(
    operation: (client: TransactionClient) => Promise<TResult>
  ): Promise<TResult> => {
    transactionSpy();
    return operation(transactionClient);
  };
  const laboratoryChargeAutomation = {
    provisionForSampleReceivedItem: jest.fn().mockResolvedValue({ status: "created" })
  };
  const laboratoryBillingMapping = {
    getMapping: jest.fn().mockResolvedValue({
      mappingState: "CONFIGURED",
      amount: 543.21
    })
  };
  const identifierResolver = {
    resolvePatientId: jest.fn().mockResolvedValue({ id: patientId })
  };
  const service = new LaboratoryService(
    repositoryFactory,
    numberGenerator,
    references,
    transactionRunner,
    laboratoryChargeAutomation,
    laboratoryBillingMapping,
    identifierResolver
  );
  return {
    service,
    repository,
    references,
    repositoryFactory,
    numberGenerator,
    transactionSpy,
    transactionClient,
    laboratoryChargeAutomation,
    laboratoryBillingMapping,
    identifierResolver
  };
}

describe("laboratory lab test catalog service", () => {
  it("creates a lab test with tenant-owned hospital and audit fields", async () => {
    const { service, repository, references } = serviceFixture();

    const result = await service.createLabTest(context, {
      testCode: "CBC",
      name: "Complete Blood Count",
      categoryCode: LAB_TEST_CATEGORY.BLOOD,
      price: 250,
      departmentId
    });

    expect(result.testCode).toBe("CBC");
    expect(references.departments.findById).toHaveBeenCalledWith(hospitalId, departmentId);
    const createCalls = repository.createLabTest.mock.calls as readonly (readonly [
      Prisma.LabTestCreateInput
    ])[];
    const data = createCalls[0]?.[0];
    if (!data) throw new Error("Expected create call");
    expect(data).toMatchObject({
      hospital: { connect: { id: hospitalId } },
      creator: { connect: { id: userId } },
      active: true,
      department: { connect: { id: departmentId } }
    });
  });

  it("creates a lab order in one transaction using shared number generation", async () => {
    const {
      service,
      repository,
      repositoryFactory,
      numberGenerator,
      transactionSpy,
      transactionClient
    } = serviceFixture();

    const result = await service.createLabOrder(context, {
      patientId,
      doctorId,
      encounterId,
      priority: LAB_PRIORITY.URGENT,
      items: [{ labTestId, lineNumber: 1 }]
    });

    expect(result.orderNumber).toBe("LAB2026000001");
    expect(transactionSpy).toHaveBeenCalledTimes(1);
    expect(repositoryFactory).toHaveBeenCalledWith(transactionClient);
    expect(numberGenerator.generate).toHaveBeenCalledWith(hospitalId, "LAB_ORDER", "LAB", {
      client: transactionClient
    });
    const createCall = repository.createLabOrder.mock.calls[0]?.[0];
    if (!createCall) throw new Error("Expected lab order create call");
    expect(createCall).toMatchObject({
      hospital: { connect: { id: hospitalId } },
      patient: { connect: { id: patientId } },
      doctor: { connect: { id: doctorId } },
      encounter: { connect: { id: encounterId } },
      creator: { connect: { id: userId } },
      status: LAB_ORDER_STATUS.ORDERED,
      priority: LAB_PRIORITY.URGENT
    });
    expect(createCall.items?.create).toEqual([
      expect.objectContaining({
        priceSnapshot: 543.21,
        testCodeSnapshot: "CBC",
        testNameSnapshot: "Complete Blood Count"
      })
    ]);
  });

  it("resolves a lab order by business number inside the current hospital scope", async () => {
    const repository = repositoryMock({
      findLabOrderByNumber: jest.fn().mockResolvedValue(labOrder({ orderNumber: "LAB2026000001" }))
    });
    const { service } = serviceFixture(repository);

    const result = await service.getLabOrderByNumber(context, "LAB2026000001");

    expect(result.orderNumber).toBe("LAB2026000001");
    expect(repository.findLabOrderByNumber.mock.calls).toContainEqual([
      hospitalId,
      "LAB2026000001"
    ]);
    expect(repository.findLabOrderById.mock.calls).toHaveLength(0);
  });

  it("does not resolve a lab order business number outside the current hospital scope", async () => {
    const repository = repositoryMock({
      findLabOrderByNumber: jest.fn().mockResolvedValue(null)
    });
    const { service } = serviceFixture(repository);

    await expect(
      service.getLabOrderByNumber({ ...context, hospitalId: otherHospitalId }, "LAB2026000001")
    ).rejects.toBeInstanceOf(NotFoundError);

    expect(repository.findLabOrderByNumber.mock.calls).toContainEqual([
      otherHospitalId,
      "LAB2026000001"
    ]);
  });

  it("validates lab order references and duplicate tests", async () => {
    await expect(
      serviceFixture(repositoryMock(), null).service.createLabOrder(context, {
        patientId,
        items: [{ labTestId, lineNumber: 1 }]
      })
    ).resolves.toBeDefined();

    await expect(
      serviceFixture(repositoryMock()).service.createLabOrder(context, {
        patientId,
        items: [
          { labTestId, lineNumber: 1 },
          { labTestId, lineNumber: 2 }
        ]
      })
    ).rejects.toBeInstanceOf(ConflictError);

    const missingTestRepository = repositoryMock({
      findLabTestsByIds: jest.fn().mockResolvedValue([])
    });
    await expect(
      serviceFixture(missingTestRepository).service.createLabOrder(context, {
        patientId,
        items: [{ labTestId, lineNumber: 1 }]
      })
    ).rejects.toBeInstanceOf(NotFoundError);

    const inactiveTestRepository = repositoryMock({
      findLabTestsByIds: jest.fn().mockResolvedValue([labTest({ active: false })])
    });
    await expect(
      serviceFixture(inactiveTestRepository).service.createLabOrder(context, {
        patientId,
        items: [{ labTestId, lineNumber: 1 }]
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("searches and loads lab orders with tenant scope", async () => {
    const { service, repository } = serviceFixture();

    const list = await service.searchLabOrders(context, {
      search: "ani",
      status: LAB_ORDER_STATUS.ORDERED,
      priority: LAB_PRIORITY.ROUTINE,
      patientId,
      doctorId,
      page: 0,
      size: 20,
      sortBy: "orderDate",
      sortDirection: "desc"
    });
    const detail = await service.getLabOrder(context, labOrderId);

    expect(list.totalElements).toBe(1);
    expect(detail.id).toBe(labOrderId);
    expect(repository.searchLabOrders.mock.calls[0]?.[0]).toMatchObject({
      hospitalId,
      search: "ani",
      patientId,
      doctorId
    });
    expect(repository.findLabOrderById.mock.calls[0]).toEqual([hospitalId, labOrderId]);
  });

  it("updates lab order status through approved transitions with optimistic locking", async () => {
    const repository = repositoryMock({
      findLabOrderById: jest.fn().mockResolvedValue(labOrder({ status: LAB_ORDER_STATUS.ORDERED })),
      updateLabOrder: jest
        .fn()
        .mockResolvedValue(labOrder({ status: LAB_ORDER_STATUS.SAMPLE_COLLECTED, version: 2 }))
    });
    const { service } = serviceFixture(repository);

    const result = await service.updateLabOrderStatus(context, labOrderId, {
      status: LAB_ORDER_STATUS.SAMPLE_COLLECTED,
      expectedVersion: 1
    });

    expect(result.status).toBe(LAB_ORDER_STATUS.SAMPLE_COLLECTED);
    expect(repository.updateLabOrder.mock.calls[0]?.[0]).toBe(hospitalId);
    expect(repository.updateLabOrder.mock.calls[0]?.[2]).toBe(1);
  });

  it("rejects invalid lab order status transitions and version conflicts", async () => {
    await expect(
      serviceFixture().service.updateLabOrderStatus(context, labOrderId, {
        status: LAB_ORDER_STATUS.COMPLETED,
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);

    await expect(
      serviceFixture().service.updateLabOrderStatus(context, labOrderId, {
        status: LAB_ORDER_STATUS.SAMPLE_COLLECTED,
        expectedVersion: 99
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("cancels a lab order from allowed states and prevents duplicate cancellation", async () => {
    const repository = repositoryMock({
      findLabOrderById: jest.fn().mockResolvedValue(labOrder({ status: LAB_ORDER_STATUS.ORDERED })),
      updateLabOrder: jest
        .fn()
        .mockResolvedValue(labOrder({ status: LAB_ORDER_STATUS.CANCELLED, version: 2 }))
    });
    const { service } = serviceFixture(repository);

    const result = await service.cancelLabOrder(context, labOrderId, {
      cancellationReason: "Duplicate order",
      expectedVersion: 1
    });

    expect(result.status).toBe(LAB_ORDER_STATUS.CANCELLED);
    expect(repository.updateLabOrder.mock.calls[0]?.[3]).toMatchObject({
      status: LAB_ORDER_STATUS.CANCELLED,
      cancellationReason: "Duplicate order",
      canceller: { connect: { id: userId } }
    });

    await expect(
      serviceFixture(
        repositoryMock({
          findLabOrderById: jest
            .fn()
            .mockResolvedValue(labOrder({ status: LAB_ORDER_STATUS.CANCELLED }))
        })
      ).service.cancelLabOrder(context, labOrderId, {
        cancellationReason: "Duplicate order",
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("collects and receives lab order item samples with actor audit fields", async () => {
    const collectRepository = repositoryMock({
      findLabOrderItemById: jest.fn().mockResolvedValue(labOrderItemWithOrder()),
      updateLabOrderItem: jest.fn().mockResolvedValue(
        labOrderItem({
          status: LAB_ORDER_STATUS.SAMPLE_COLLECTED,
          sampleCollectedAt: new Date("2026-07-20T10:00:00.000Z"),
          sampleCollectedById: userId,
          updatedBy: userId,
          version: 2
        })
      )
    });
    const { service: collectService } = serviceFixture(collectRepository);

    const collected = await collectService.updateLabOrderItemStatus(
      context,
      "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      {
        status: LAB_ORDER_STATUS.SAMPLE_COLLECTED,
        expectedVersion: 1
      }
    );

    expect(collected.status).toBe(LAB_ORDER_STATUS.SAMPLE_COLLECTED);
    expect(collectRepository.updateLabOrderItem.mock.calls[0]?.[2]).toMatchObject({
      status: LAB_ORDER_STATUS.SAMPLE_COLLECTED,
      collector: { connect: { id: userId } },
      updater: { connect: { id: userId } }
    });

    const receiveRepository = repositoryMock({
      findLabOrderItemById: jest.fn().mockResolvedValue(
        labOrderItemWithOrder({
          status: LAB_ORDER_STATUS.SAMPLE_COLLECTED,
          sampleCollectedAt: new Date("2026-07-20T10:00:00.000Z")
        })
      ),
      updateLabOrderItem: jest.fn().mockResolvedValue(
        labOrderItem({
          status: LAB_ORDER_STATUS.SAMPLE_RECEIVED,
          sampleCollectedAt: new Date("2026-07-20T10:00:00.000Z"),
          sampleReceivedAt: new Date("2026-07-20T10:30:00.000Z"),
          sampleReceivedById: userId,
          updatedBy: userId,
          version: 2
        })
      )
    });
    const { service: receiveService, laboratoryChargeAutomation } =
      serviceFixture(receiveRepository);

    const received = await receiveService.updateLabOrderItemStatus(
      context,
      "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      {
        status: LAB_ORDER_STATUS.SAMPLE_RECEIVED,
        expectedVersion: 1
      }
    );

    expect(received.status).toBe(LAB_ORDER_STATUS.SAMPLE_RECEIVED);
    expect(receiveRepository.updateLabOrderItem.mock.calls[0]?.[2]).toMatchObject({
      status: LAB_ORDER_STATUS.SAMPLE_RECEIVED,
      receiver: { connect: { id: userId } },
      updater: { connect: { id: userId } }
    });
    const chargeAutomationCalls = laboratoryChargeAutomation.provisionForSampleReceivedItem.mock
      .calls as readonly [LaboratoryServiceContext, LabOrderItemWithOrder][];
    expect(chargeAutomationCalls[0]?.[0]).toBe(context);
    expect(chargeAutomationCalls[0]?.[1]).toMatchObject({
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      status: LAB_ORDER_STATUS.SAMPLE_RECEIVED
    });
    expect(chargeAutomationCalls[0]?.[1].labOrder.orderNumber).toBe("LAB2026000001");
  });

  it("does not trigger laboratory charge automation for non-billable item status transitions", async () => {
    const repository = repositoryMock({
      findLabOrderItemById: jest.fn().mockResolvedValue(labOrderItemWithOrder()),
      updateLabOrderItem: jest
        .fn()
        .mockResolvedValue(labOrderItem({ status: LAB_ORDER_STATUS.SAMPLE_COLLECTED }))
    });
    const { service, laboratoryChargeAutomation } = serviceFixture(repository);

    await service.updateLabOrderItemStatus(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", {
      status: LAB_ORDER_STATUS.SAMPLE_COLLECTED,
      expectedVersion: 1
    });

    expect(laboratoryChargeAutomation.provisionForSampleReceivedItem).not.toHaveBeenCalled();
  });

  it("rejects duplicate sample collection and receive before collection", async () => {
    await expect(
      serviceFixture(
        repositoryMock({
          findLabOrderItemById: jest.fn().mockResolvedValue(
            labOrderItemWithOrder({
              status: LAB_ORDER_STATUS.SAMPLE_COLLECTED,
              sampleCollectedAt: new Date("2026-07-20T10:00:00.000Z")
            })
          )
        })
      ).service.updateLabOrderItemStatus(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", {
        status: LAB_ORDER_STATUS.SAMPLE_COLLECTED,
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(ConflictError);

    await expect(
      serviceFixture().service.updateLabOrderItemStatus(
        context,
        "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        {
          status: LAB_ORDER_STATUS.SAMPLE_RECEIVED,
          expectedVersion: 1
        }
      )
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("rejects invalid item transitions, cancelled parent orders, and version conflicts", async () => {
    await expect(
      serviceFixture().service.updateLabOrderItemStatus(
        context,
        "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        {
          status: LAB_ORDER_STATUS.COMPLETED,
          expectedVersion: 1
        }
      )
    ).rejects.toBeInstanceOf(BusinessRuleError);

    await expect(
      serviceFixture(
        repositoryMock({
          findLabOrderItemById: jest.fn().mockResolvedValue({
            ...labOrderItemWithOrder(),
            labOrder: {
              id: labOrderId,
              hospitalId,
              status: LAB_ORDER_STATUS.CANCELLED,
              deletedAt: null
            }
          })
        })
      ).service.updateLabOrderItemStatus(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", {
        status: LAB_ORDER_STATUS.SAMPLE_COLLECTED,
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);

    await expect(
      serviceFixture().service.updateLabOrderItemStatus(
        context,
        "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        {
          status: LAB_ORDER_STATUS.SAMPLE_COLLECTED,
          expectedVersion: 99
        }
      )
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("enters a text lab result and completes the item in one transaction", async () => {
    const repository = repositoryMock({
      findLabOrderItemById: jest.fn().mockResolvedValue(
        labOrderItemWithOrder({
          status: LAB_ORDER_STATUS.IN_PROGRESS,
          sampleCollectedAt: new Date("2026-07-20T10:00:00.000Z"),
          sampleReceivedAt: new Date("2026-07-20T10:30:00.000Z")
        })
      ),
      createLabResult: jest.fn().mockResolvedValue(labResult({ resultText: "Hemoglobin normal" })),
      updateLabOrderItem: jest
        .fn()
        .mockResolvedValue(labOrderItem({ status: LAB_ORDER_STATUS.COMPLETED }))
    });
    const { service, repositoryFactory, transactionSpy, transactionClient } =
      serviceFixture(repository);

    const result = await service.enterLabResult(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", {
      resultText: "Hemoglobin normal",
      abnormalFlag: false,
      unit: "g/dL",
      referenceRange: "13-17"
    });

    expect(result.resultText).toBe("Hemoglobin normal");
    expect(transactionSpy).toHaveBeenCalledTimes(1);
    expect(repositoryFactory).toHaveBeenCalledWith(transactionClient);
    expect(repository.createLabResult.mock.calls[0]?.[0]).toMatchObject({
      labOrderItem: { connect: { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" } },
      resultText: "Hemoglobin normal",
      abnormalFlag: false,
      unit: "g/dL",
      referenceRange: "13-17",
      entrant: { connect: { id: userId } }
    });
    const itemUpdateData = repository.updateLabOrderItem.mock.calls[0]?.[2];
    expect(itemUpdateData).toMatchObject({
      status: LAB_ORDER_STATUS.COMPLETED,
      updater: { connect: { id: userId } }
    });
    expect(itemUpdateData?.completedAt).toBeInstanceOf(Date);
  });

  it("enters JSON and combined text plus JSON lab results", async () => {
    const repository = repositoryMock({
      findLabOrderItemById: jest
        .fn()
        .mockResolvedValue(labOrderItemWithOrder({ status: LAB_ORDER_STATUS.IN_PROGRESS })),
      createLabResult: jest.fn().mockResolvedValue(
        labResult({
          resultText: "CBC panel",
          resultJson: { hemoglobin: 14.2 } as unknown as LabResult["resultJson"]
        })
      )
    });
    const { service } = serviceFixture(repository);

    await expect(
      service.enterLabResult(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", {
        resultJson: { hemoglobin: 14.2 }
      })
    ).resolves.toBeDefined();
    await expect(
      service.enterLabResult(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", {
        resultText: "CBC panel",
        resultJson: { hemoglobin: 14.2 }
      })
    ).resolves.toBeDefined();
  });

  it("rejects empty result content", async () => {
    const { service } = serviceFixture();

    await expect(
      service.enterLabResult(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", {})
    ).rejects.toBeInstanceOf(BusinessRuleError);
    await expect(
      service.enterLabResult(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", { resultText: "   " })
    ).rejects.toBeInstanceOf(BusinessRuleError);
    await expect(
      service.enterLabResult(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", { resultJson: {} })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("rejects duplicate result entry", async () => {
    const repository = repositoryMock({
      findLabOrderItemById: jest
        .fn()
        .mockResolvedValue(labOrderItemWithOrder({ status: LAB_ORDER_STATUS.IN_PROGRESS })),
      findLabResultByOrderItemId: jest.fn().mockResolvedValue(labResult())
    });
    const { service } = serviceFixture(repository);

    await expect(
      service.enterLabResult(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", {
        resultText: "Normal"
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);

    expect(repository.createLabResult.mock.calls).toHaveLength(0);
  });

  it("rejects result entry for wrong lifecycle or cancelled records", async () => {
    await expect(
      serviceFixture().service.enterLabResult(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", {
        resultText: "Normal"
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);

    await expect(
      serviceFixture(
        repositoryMock({
          findLabOrderItemById: jest
            .fn()
            .mockResolvedValue(labOrderItemWithOrder({ status: LAB_ORDER_STATUS.CANCELLED }))
        })
      ).service.enterLabResult(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", {
        resultText: "Normal"
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);

    await expect(
      serviceFixture(
        repositoryMock({
          findLabOrderItemById: jest.fn().mockResolvedValue({
            ...labOrderItemWithOrder({ status: LAB_ORDER_STATUS.IN_PROGRESS }),
            labOrder: {
              id: labOrderId,
              hospitalId,
              status: LAB_ORDER_STATUS.CANCELLED,
              deletedAt: null
            }
          })
        })
      ).service.enterLabResult(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", {
        resultText: "Normal"
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("propagates item completion failure so transaction can roll back result entry", async () => {
    const repository = repositoryMock({
      findLabOrderItemById: jest
        .fn()
        .mockResolvedValue(labOrderItemWithOrder({ status: LAB_ORDER_STATUS.IN_PROGRESS })),
      createLabResult: jest.fn().mockResolvedValue(labResult()),
      updateLabOrderItem: jest.fn().mockRejectedValue(new Error("item update failed"))
    });
    const { service, transactionSpy } = serviceFixture(repository);

    await expect(
      service.enterLabResult(context, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", {
        resultText: "Normal"
      })
    ).rejects.toThrow("item update failed");

    expect(transactionSpy).toHaveBeenCalledTimes(1);
    expect(repository.createLabResult.mock.calls).toHaveLength(1);
    expect(repository.updateLabOrderItem.mock.calls).toHaveLength(1);
  });

  it("updates text lab result with optimistic locking and audit fields", async () => {
    const repository = repositoryMock({
      findLabResultById: jest.fn().mockResolvedValue(labResultWithOrderItem()),
      updateLabResult: jest.fn().mockResolvedValue(
        labResult({
          resultText: "Updated normal",
          updatedBy: userId,
          version: 2
        })
      )
    });
    const { service } = serviceFixture(repository);

    const result = await service.updateLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
      resultText: "Updated normal",
      expectedVersion: 1
    });

    expect(result.resultText).toBe("Updated normal");
    const updateCall = repository.updateLabResult.mock.calls[0];
    expect(updateCall?.[0]).toBe("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");
    expect(updateCall?.[1]).toBe(1);
    expect(updateCall?.[2]).toMatchObject({
      resultText: "Updated normal",
      updater: { connect: { id: userId } }
    });
    expect(updateCall?.[2]).not.toHaveProperty("enteredBy");
    expect(updateCall?.[2]).not.toHaveProperty("verifiedBy");
    expect(updateCall?.[2]).not.toHaveProperty("publishedAt");
  });

  it("updates JSON and combined text plus JSON lab results", async () => {
    const repository = repositoryMock({
      findLabResultById: jest.fn().mockResolvedValue(labResultWithOrderItem()),
      updateLabResult: jest.fn().mockResolvedValue(
        labResult({
          resultText: "CBC updated",
          resultJson: { hemoglobin: 14.8 } as unknown as LabResult["resultJson"],
          version: 2
        })
      )
    });
    const { service } = serviceFixture(repository);

    await expect(
      service.updateLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        resultJson: { hemoglobin: 14.8 },
        expectedVersion: 1
      })
    ).resolves.toBeDefined();
    await expect(
      service.updateLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        resultText: "CBC updated",
        resultJson: { hemoglobin: 14.8 },
        expectedVersion: 1
      })
    ).resolves.toBeDefined();
  });

  it("rejects empty lab result updates", async () => {
    const { service } = serviceFixture();

    await expect(
      service.updateLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
    await expect(
      service.updateLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        resultText: " ",
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
    await expect(
      service.updateLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        resultJson: {},
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("rejects verified, cancelled parent, soft-deleted, and version-conflicted updates", async () => {
    await expect(
      serviceFixture(
        repositoryMock({
          findLabResultById: jest
            .fn()
            .mockResolvedValue(labResultWithOrderItem({ verifiedBy: userId }))
        })
      ).service.updateLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        resultText: "Updated",
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);

    await expect(
      serviceFixture(
        repositoryMock({
          findLabResultById: jest.fn().mockResolvedValue({
            ...labResultWithOrderItem(),
            labOrderItem: {
              id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
              status: LAB_ORDER_STATUS.COMPLETED,
              labOrder: {
                id: labOrderId,
                hospitalId,
                status: LAB_ORDER_STATUS.CANCELLED,
                deletedAt: null
              }
            }
          })
        })
      ).service.updateLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        resultText: "Updated",
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(ConflictError);

    await expect(
      serviceFixture(
        repositoryMock({
          findLabResultById: jest.fn().mockResolvedValue({
            ...labResultWithOrderItem(),
            labOrderItem: {
              id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
              status: LAB_ORDER_STATUS.CANCELLED,
              labOrder: {
                id: labOrderId,
                hospitalId,
                status: LAB_ORDER_STATUS.COMPLETED,
                deletedAt: null
              }
            }
          })
        })
      ).service.updateLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        resultText: "Updated",
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(ConflictError);

    await expect(
      serviceFixture(
        repositoryMock({ findLabResultById: jest.fn().mockResolvedValue(null) })
      ).service.updateLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        resultText: "Updated",
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      serviceFixture().service.updateLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        resultText: "Updated",
        expectedVersion: 99
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("verifies and publishes a completed lab result with audit fields", async () => {
    const verifiedAt = new Date("2026-07-20T12:00:00.000Z");
    const repository = repositoryMock({
      findLabResultById: jest.fn().mockResolvedValue(labResultWithOrderItem()),
      updateLabResult: jest.fn().mockResolvedValue(
        labResult({
          verifiedBy: userId,
          verifiedAt,
          verificationNotes: "Reviewed",
          publishedAt: verifiedAt,
          updatedBy: userId,
          version: 2
        })
      )
    });
    const { service } = serviceFixture(repository);

    const result = await service.verifyLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
      verificationNotes: "Reviewed",
      expectedVersion: 1
    });

    expect(result.verifiedBy).toBe(userId);
    expect(result.verifiedAt).toBe(verifiedAt.toISOString());
    expect(result.publishedAt).toBe(verifiedAt.toISOString());
    expect(result.version).toBe(2);
    const updateCall = repository.updateLabResult.mock.calls[0];
    expect(updateCall?.[0]).toBe("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");
    expect(updateCall?.[1]).toBe(1);
    expect(updateCall?.[2]).toMatchObject({
      verifier: { connect: { id: userId } },
      verificationNotes: "Reviewed",
      updater: { connect: { id: userId } }
    });
    expect(updateCall?.[2]?.verifiedAt).toBeInstanceOf(Date);
    expect(updateCall?.[2]?.publishedAt).toBeInstanceOf(Date);
  });

  it("rejects duplicate verification", async () => {
    const { service, repository } = serviceFixture(
      repositoryMock({
        findLabResultById: jest
          .fn()
          .mockResolvedValue(labResultWithOrderItem({ verifiedBy: userId }))
      })
    );

    await expect(
      service.verifyLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(ConflictError);

    expect(repository.updateLabResult.mock.calls).toHaveLength(0);
  });

  it("rejects verification for missing, cancelled, and non-completed records", async () => {
    await expect(
      serviceFixture(
        repositoryMock({ findLabResultById: jest.fn().mockResolvedValue(null) })
      ).service.verifyLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      serviceFixture(
        repositoryMock({
          findLabResultById: jest.fn().mockResolvedValue({
            ...labResultWithOrderItem(),
            labOrderItem: {
              id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
              status: LAB_ORDER_STATUS.COMPLETED,
              labOrder: {
                id: labOrderId,
                hospitalId,
                status: LAB_ORDER_STATUS.CANCELLED,
                deletedAt: null
              }
            }
          })
        })
      ).service.verifyLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(ConflictError);

    await expect(
      serviceFixture(
        repositoryMock({
          findLabResultById: jest.fn().mockResolvedValue({
            ...labResultWithOrderItem(),
            labOrderItem: {
              id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
              status: LAB_ORDER_STATUS.CANCELLED,
              labOrder: {
                id: labOrderId,
                hospitalId,
                status: LAB_ORDER_STATUS.COMPLETED,
                deletedAt: null
              }
            }
          })
        })
      ).service.verifyLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(ConflictError);

    await expect(
      serviceFixture(
        repositoryMock({
          findLabResultById: jest.fn().mockResolvedValue({
            ...labResultWithOrderItem(),
            labOrderItem: {
              id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
              status: LAB_ORDER_STATUS.IN_PROGRESS,
              labOrder: {
                id: labOrderId,
                hospitalId,
                status: LAB_ORDER_STATUS.IN_PROGRESS,
                deletedAt: null
              }
            }
          })
        })
      ).service.verifyLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("rejects verification version conflicts and keeps verified results immutable for updates", async () => {
    const { service } = serviceFixture();

    await expect(
      service.verifyLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        expectedVersion: 99
      })
    ).rejects.toBeInstanceOf(ConflictError);

    await expect(
      serviceFixture(
        repositoryMock({
          findLabResultById: jest
            .fn()
            .mockResolvedValue(labResultWithOrderItem({ verifiedAt: new Date() }))
        })
      ).service.updateLabResult(context, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", {
        resultText: "Should fail",
        expectedVersion: 1
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("prevents duplicate lab test codes within the same hospital", async () => {
    const repository = repositoryMock({
      findLabTestByCode: jest.fn().mockResolvedValue(labTest())
    });
    const { service } = serviceFixture(repository);

    await expect(
      service.createLabTest(context, {
        testCode: "CBC",
        name: "Complete Blood Count",
        categoryCode: LAB_TEST_CATEGORY.BLOOD,
        price: 250
      })
    ).rejects.toBeInstanceOf(ConflictError);

    expect(repository.createLabTest.mock.calls).toHaveLength(0);
  });

  it("updates a lab test with optimistic locking and duplicate prevention", async () => {
    const repository = repositoryMock({
      updateLabTest: jest.fn().mockResolvedValue(labTest({ name: "CBC Updated", version: 2 }))
    });
    const { service } = serviceFixture(repository);

    const result = await service.updateLabTest(context, labTestId, {
      name: "CBC Updated",
      expectedVersion: 1
    });

    expect(result.name).toBe("CBC Updated");
    const updateCalls = repository.updateLabTest.mock.calls as readonly (readonly [
      string,
      string,
      number,
      Prisma.LabTestUpdateInput
    ])[];
    const updateCall = updateCalls[0];
    if (!updateCall) throw new Error("Expected update call");
    expect(updateCall[0]).toBe(hospitalId);
    expect(updateCall[1]).toBe(labTestId);
    expect(updateCall[2]).toBe(1);
    expect(updateCall[3]).toMatchObject({
      name: "CBC Updated",
      updater: { connect: { id: userId } }
    });
  });

  it("rejects update version conflicts before persistence", async () => {
    const { service, repository } = serviceFixture(repositoryMock());

    await expect(
      service.updateLabTest(context, labTestId, { name: "CBC Updated", expectedVersion: 99 })
    ).rejects.toBeInstanceOf(ConflictError);

    expect(repository.updateLabTest.mock.calls).toHaveLength(0);
  });

  it("activates and deactivates lab tests with status validation", async () => {
    const inactiveRepository = repositoryMock({
      findLabTestById: jest.fn().mockResolvedValue(labTest({ active: false })),
      updateLabTest: jest.fn().mockResolvedValue(labTest({ active: true, version: 2 }))
    });
    const { service: activateService } = serviceFixture(inactiveRepository);
    const activated = await activateService.activateLabTest(context, labTestId, 1);

    expect(activated.active).toBe(true);
    const activateCall = inactiveRepository.updateLabTest.mock.calls[0];
    expect(activateCall?.[0]).toBe(hospitalId);
    expect(activateCall?.[1]).toBe(labTestId);
    expect(activateCall?.[2]).toBe(1);
    expect(activateCall?.[3]).toMatchObject({ active: true });

    const activeRepository = repositoryMock({
      findLabTestById: jest.fn().mockResolvedValue(labTest({ active: true })),
      updateLabTest: jest.fn().mockResolvedValue(labTest({ active: false, version: 2 }))
    });
    const { service: deactivateService } = serviceFixture(activeRepository);
    const deactivated = await deactivateService.deactivateLabTest(context, labTestId, 1);

    expect(deactivated.active).toBe(false);
    const deactivateCall = activeRepository.updateLabTest.mock.calls[0];
    expect(deactivateCall?.[0]).toBe(hospitalId);
    expect(deactivateCall?.[1]).toBe(labTestId);
    expect(deactivateCall?.[2]).toBe(1);
    expect(deactivateCall?.[3]).toMatchObject({ active: false });
  });

  it("rejects repeated activate or deactivate operations", async () => {
    await expect(
      serviceFixture(
        repositoryMock({ findLabTestById: jest.fn().mockResolvedValue(labTest({ active: true })) })
      ).service.activateLabTest(context, labTestId, 1)
    ).rejects.toBeInstanceOf(BusinessRuleError);

    await expect(
      serviceFixture(
        repositoryMock({ findLabTestById: jest.fn().mockResolvedValue(labTest({ active: false })) })
      ).service.deactivateLabTest(context, labTestId, 1)
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("returns search results using tenant-scoped filters and excludes soft deletes through repository contract", async () => {
    const { service, repository } = serviceFixture();

    const result = await service.searchLabTests(context, {
      search: "cbc",
      categoryCode: LAB_TEST_CATEGORY.BLOOD,
      active: true,
      page: 0,
      size: 20,
      sortBy: "name",
      sortDirection: "asc"
    });

    expect(result.totalElements).toBe(1);
    expect(repository.searchLabTests.mock.calls[0]?.[0]).toEqual({
      hospitalId,
      search: "cbc",
      categoryCode: LAB_TEST_CATEGORY.BLOOD,
      active: true,
      page: 0,
      size: 20,
      sortBy: "name",
      sortDirection: "asc"
    });
  });

  it("returns PHI-safe patient lab history with approved filters", async () => {
    const repository = repositoryMock({
      searchPatientLabHistory: jest.fn().mockResolvedValue({
        content: [
          patientLabHistoryRecord({
            resultText: "Normal",
            verifiedBy: userId,
            updatedBy: userId,
            version: 4
          })
        ],
        totalElements: 1
      })
    });
    const { service, identifierResolver } = serviceFixture(repository);

    const result = await service.getPatientLabHistory(context, {
      patientId,
      dateFrom: new Date("2026-07-01T00:00:00.000Z"),
      dateTo: new Date("2026-07-31T23:59:59.000Z"),
      categoryCode: LAB_TEST_CATEGORY.BLOOD,
      doctorId,
      abnormalFlag: false,
      page: 0,
      size: 20,
      sortBy: "verifiedAt",
      sortDirection: "desc"
    });

    expect(identifierResolver.resolvePatientId).toHaveBeenCalledWith(hospitalId, patientId);
    expect(repository.searchPatientLabHistory.mock.calls[0]?.[0]).toMatchObject({
      hospitalId,
      patientId,
      categoryCode: LAB_TEST_CATEGORY.BLOOD,
      doctorId,
      abnormalFlag: false,
      sortBy: "verifiedAt"
    });
    expect(result.content[0]).toEqual({
      resultId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      labOrderId,
      labOrderItemId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      orderNumber: "LAB2026000001",
      orderDate: "2026-07-20T09:00:00.000Z",
      testName: "Complete Blood Count",
      testCode: "CBC",
      category: LAB_TEST_CATEGORY.BLOOD,
      doctor: { id: doctorId, doctorCode: "DOC001", firstName: "Doc", lastName: "One" },
      verifiedAt: "2026-07-20T12:00:00.000Z",
      publishedAt: "2026-07-20T12:05:00.000Z",
      resultText: "Normal",
      resultJson: null,
      unit: null,
      referenceRange: null,
      interpretation: null,
      abnormalFlag: false
    });
    expect(result.content[0]).not.toHaveProperty("enteredBy");
    expect(result.content[0]).not.toHaveProperty("updatedBy");
    expect(result.content[0]).not.toHaveProperty("verifiedBy");
    expect(result.content[0]).not.toHaveProperty("verificationNotes");
    expect(result.content[0]).not.toHaveProperty("deletedAt");
    expect(result.content[0]).not.toHaveProperty("version");
  });

  it("rejects missing, deleted, and cross-hospital patients before loading lab history", async () => {
    const repository = repositoryMock();
    const { service } = serviceFixture(repository, { id: departmentId });
    const missingPatientService = new LaboratoryService(
      jest.fn().mockReturnValue(repository),
      { generate: jest.fn() },
      {
        departments: { findById: jest.fn() },
        patients: { findById: jest.fn().mockResolvedValue(null) },
        doctors: { findById: jest.fn() },
        encounters: { findById: jest.fn() }
      },
      async <TResult>(operation: (client: TransactionClient) => Promise<TResult>) =>
        operation({} as TransactionClient),
      { provisionForSampleReceivedItem: jest.fn() },
      { getMapping: jest.fn() },
      { resolvePatientId: jest.fn().mockRejectedValue(new NotFoundError("Patient not found")) }
    );

    await expect(
      missingPatientService.getPatientLabHistory(
        { ...context, hospitalId: otherHospitalId },
        {
          patientId,
          page: 0,
          size: 20
        }
      )
    ).rejects.toBeInstanceOf(NotFoundError);

    expect(repository.searchPatientLabHistory.mock.calls).toHaveLength(0);
    await expect(
      service.getPatientLabHistory(context, { patientId, page: 0, size: 20 })
    ).resolves.toBeDefined();
  });

  it("rejects missing lab tests and cross-hospital department references", async () => {
    await expect(
      serviceFixture(
        repositoryMock({ findLabTestById: jest.fn().mockResolvedValue(null) })
      ).service.getLabTest({ ...context, hospitalId: otherHospitalId }, labTestId)
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      serviceFixture(repositoryMock(), null).service.createLabTest(context, {
        testCode: "CBC",
        name: "Complete Blood Count",
        categoryCode: LAB_TEST_CATEGORY.BLOOD,
        price: 250,
        departmentId
      })
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
