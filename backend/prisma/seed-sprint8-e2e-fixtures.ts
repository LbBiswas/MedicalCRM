import "dotenv/config";
import {
  BillingApprovalStatus,
  BillingCatalogStatus,
  LabOrderItemStatus,
  LabOrderStatus,
  LabPriority,
  LabTestCategory,
  PfaStatus,
  Prisma,
  PrismaClient
} from "@prisma/client";
import { logger } from "../src/config/logger";

const prisma = new PrismaClient();

const QA_PREFIX = "QA-S8";
const HOSPITAL_A_CODE = "HOSP1";
const HOSPITAL_B_CODE = "QA-S8-HOSP-B";
const ACTOR_USERNAME = "admin";

const today = new Date();
const effectiveFrom = new Date(Date.UTC(2026, 0, 1));
const effectiveTo = new Date(Date.UTC(2028, 11, 31));

function asDateOnly(value: Date): Date {
  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
}

async function upsertBillingServiceVersion(input: {
  readonly serviceId: string;
  readonly versionNumber: number;
  readonly price: string;
  readonly approvalStatus: BillingApprovalStatus;
  readonly actorUserId: string;
}) {
  return prisma.billingServiceVersion.upsert({
    where: {
      serviceId_versionNumber: {
        serviceId: input.serviceId,
        versionNumber: input.versionNumber
      }
    },
    update: {
      effectiveFrom: asDateOnly(effectiveFrom),
      effectiveTo: asDateOnly(effectiveTo),
      price: new Prisma.Decimal(input.price),
      unit: "EACH",
      approvalStatus: input.approvalStatus,
      updatedBy: input.actorUserId
    },
    create: {
      serviceId: input.serviceId,
      versionNumber: input.versionNumber,
      effectiveFrom: asDateOnly(effectiveFrom),
      effectiveTo: asDateOnly(effectiveTo),
      price: new Prisma.Decimal(input.price),
      unit: "EACH",
      approvalStatus: input.approvalStatus,
      createdBy: input.actorUserId
    },
    include: {
      service: true
    }
  });
}

function mappingEntry(input: {
  readonly labTestCode: string;
  readonly serviceId: string;
  readonly serviceCode: string;
  readonly serviceVersionId: string;
  readonly status: "ACTIVE" | "INACTIVE";
}) {
  return {
    configurationKey: input.labTestCode,
    labTestCode: input.labTestCode,
    billingServiceId: input.serviceId,
    billingServiceVersionId: input.serviceVersionId,
    serviceVersionId: input.serviceVersionId,
    businessIdentifier: input.serviceCode,
    status: input.status,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2028-12-31",
    priority: 0
  };
}

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Sprint 8 E2E QA fixture seeding is disabled in production.");
  }

  const actor = await prisma.user.findUniqueOrThrow({ where: { username: ACTOR_USERNAME } });
  const hospitalA = await prisma.hospital.findUniqueOrThrow({
    where: { hospitalCode: HOSPITAL_A_CODE }
  });
  const hospitalB = await prisma.hospital.upsert({
    where: { hospitalCode: HOSPITAL_B_CODE },
    update: {
      name: "QA Sprint 8 Hospital B",
      status: "active"
    },
    create: {
      hospitalCode: HOSPITAL_B_CODE,
      name: "QA Sprint 8 Hospital B",
      legalName: "QA Sprint 8 Hospital B",
      registrationNumber: "QA-S8-HOSP-B",
      phone: "9000000808",
      email: "qa-sprint8-hospital-b@example.com",
      addressLine1: "QA Fixture Address",
      city: "QA City",
      state: "QA State",
      postalCode: "000008",
      country: "India",
      timezone: "Asia/Kolkata",
      status: "active"
    }
  });

  const validService = await prisma.billingService.upsert({
    where: {
      hospitalId_serviceCode: {
        hospitalId: hospitalA.id,
        serviceCode: `${QA_PREFIX}-LAB-VALID`
      }
    },
    update: {
      serviceName: "QA Sprint 8 Laboratory Governed Service",
      category: "LABORATORY",
      status: BillingCatalogStatus.ACTIVE,
      updatedBy: actor.id,
      deletedAt: null
    },
    create: {
      hospitalId: hospitalA.id,
      serviceCode: `${QA_PREFIX}-LAB-VALID`,
      serviceName: "QA Sprint 8 Laboratory Governed Service",
      category: "LABORATORY",
      status: BillingCatalogStatus.ACTIVE,
      createdBy: actor.id
    }
  });

  const validVersion = await upsertBillingServiceVersion({
    serviceId: validService.id,
    versionNumber: 1,
    price: "432.10",
    approvalStatus: BillingApprovalStatus.APPROVED,
    actorUserId: actor.id
  });
  const alternateVersion = await upsertBillingServiceVersion({
    serviceId: validService.id,
    versionNumber: 2,
    price: "543.21",
    approvalStatus: BillingApprovalStatus.APPROVED,
    actorUserId: actor.id
  });
  const pendingLabVersion = await upsertBillingServiceVersion({
    serviceId: validService.id,
    versionNumber: 3,
    price: "654.32",
    approvalStatus: BillingApprovalStatus.PENDING,
    actorUserId: actor.id
  });

  const pendingRadiologyService = await prisma.billingService.upsert({
    where: {
      hospitalId_serviceCode: {
        hospitalId: hospitalA.id,
        serviceCode: `${QA_PREFIX}-RAD-PENDING`
      }
    },
    update: {
      serviceName: "QA Sprint 8 Radiology Pending Approval Service",
      category: "RADIOLOGY",
      status: BillingCatalogStatus.ACTIVE,
      updatedBy: actor.id,
      deletedAt: null
    },
    create: {
      hospitalId: hospitalA.id,
      serviceCode: `${QA_PREFIX}-RAD-PENDING`,
      serviceName: "QA Sprint 8 Radiology Pending Approval Service",
      category: "RADIOLOGY",
      status: BillingCatalogStatus.ACTIVE,
      createdBy: actor.id
    }
  });
  const pendingRadiologyVersion = await upsertBillingServiceVersion({
    serviceId: pendingRadiologyService.id,
    versionNumber: 1,
    price: "765.43",
    approvalStatus: BillingApprovalStatus.PENDING,
    actorUserId: actor.id
  });

  const hospitalBService = await prisma.billingService.upsert({
    where: {
      hospitalId_serviceCode: {
        hospitalId: hospitalB.id,
        serviceCode: `${QA_PREFIX}-HOSP-B-LAB`
      }
    },
    update: {
      serviceName: "QA Sprint 8 Hospital B Laboratory Service",
      category: "LABORATORY",
      status: BillingCatalogStatus.ACTIVE,
      updatedBy: actor.id,
      deletedAt: null
    },
    create: {
      hospitalId: hospitalB.id,
      serviceCode: `${QA_PREFIX}-HOSP-B-LAB`,
      serviceName: "QA Sprint 8 Hospital B Laboratory Service",
      category: "LABORATORY",
      status: BillingCatalogStatus.ACTIVE,
      createdBy: actor.id
    }
  });
  await upsertBillingServiceVersion({
    serviceId: hospitalBService.id,
    versionNumber: 1,
    price: "876.54",
    approvalStatus: BillingApprovalStatus.PENDING,
    actorUserId: actor.id
  });

  const validLabTest = await prisma.labTest.upsert({
    where: {
      hospitalId_testCode: {
        hospitalId: hospitalA.id,
        testCode: `${QA_PREFIX}-LAB-VALID`
      }
    },
    update: {
      name: "QA Sprint 8 Mapped Lab Test",
      categoryCode: LabTestCategory.BLOOD,
      price: new Prisma.Decimal("111.11"),
      active: true,
      deletedAt: null,
      updatedBy: actor.id
    },
    create: {
      hospitalId: hospitalA.id,
      testCode: `${QA_PREFIX}-LAB-VALID`,
      name: "QA Sprint 8 Mapped Lab Test",
      categoryCode: LabTestCategory.BLOOD,
      price: new Prisma.Decimal("111.11"),
      durationMinutes: 15,
      preparation: "QA fixture only",
      active: true,
      createdBy: actor.id
    }
  });

  const missingMappingLabTest = await prisma.labTest.upsert({
    where: {
      hospitalId_testCode: {
        hospitalId: hospitalA.id,
        testCode: `${QA_PREFIX}-LAB-MISSING`
      }
    },
    update: {
      name: "QA Sprint 8 Missing Mapping Lab Test",
      categoryCode: LabTestCategory.BLOOD,
      price: new Prisma.Decimal("222.22"),
      active: true,
      deletedAt: null,
      updatedBy: actor.id
    },
    create: {
      hospitalId: hospitalA.id,
      testCode: `${QA_PREFIX}-LAB-MISSING`,
      name: "QA Sprint 8 Missing Mapping Lab Test",
      categoryCode: LabTestCategory.BLOOD,
      price: new Prisma.Decimal("222.22"),
      durationMinutes: 15,
      preparation: "QA fixture only",
      active: true,
      createdBy: actor.id
    }
  });

  const invalidMappingLabTest = await prisma.labTest.upsert({
    where: {
      hospitalId_testCode: {
        hospitalId: hospitalA.id,
        testCode: `${QA_PREFIX}-LAB-INVALID`
      }
    },
    update: {
      name: "QA Sprint 8 Invalid Mapping Lab Test",
      categoryCode: LabTestCategory.BLOOD,
      price: new Prisma.Decimal("333.33"),
      active: true,
      deletedAt: null,
      updatedBy: actor.id
    },
    create: {
      hospitalId: hospitalA.id,
      testCode: `${QA_PREFIX}-LAB-INVALID`,
      name: "QA Sprint 8 Invalid Mapping Lab Test",
      categoryCode: LabTestCategory.BLOOD,
      price: new Prisma.Decimal("333.33"),
      durationMinutes: 15,
      preparation: "QA fixture only",
      active: true,
      createdBy: actor.id
    }
  });

  const mappingForValid = mappingEntry({
    labTestCode: validLabTest.testCode,
    serviceId: validService.id,
    serviceCode: validService.serviceCode,
    serviceVersionId: validVersion.id,
    status: "ACTIVE"
  });
  const mappingForInvalid = mappingEntry({
    labTestCode: invalidMappingLabTest.testCode,
    serviceId: validService.id,
    serviceCode: validService.serviceCode,
    serviceVersionId: pendingLabVersion.id,
    status: "ACTIVE"
  });

  const existingConfiguration = await prisma.billingConfiguration.findUnique({
    where: {
      hospitalId_configurationCode: {
        hospitalId: hospitalA.id,
        configurationCode: "LABORATORY_SERVICE_MAPPING"
      }
    }
  });
  const existingMappings =
    existingConfiguration?.configurationValue &&
    typeof existingConfiguration.configurationValue === "object" &&
    !Array.isArray(existingConfiguration.configurationValue) &&
    Array.isArray((existingConfiguration.configurationValue as { mappings?: unknown }).mappings)
      ? [
          ...((existingConfiguration.configurationValue as { mappings: unknown[] }).mappings.filter(
            (item) =>
              !(
                item &&
                typeof item === "object" &&
                "labTestCode" in item &&
                [
                  validLabTest.testCode,
                  missingMappingLabTest.testCode,
                  invalidMappingLabTest.testCode
                ].includes(String((item as { labTestCode?: unknown }).labTestCode))
              )
          ) as Prisma.JsonArray)
        ]
      : [];
  const nextConfigurationValue = {
    mappings: [...existingMappings, mappingForValid, mappingForInvalid]
  };

  await prisma.billingConfiguration.upsert({
    where: {
      hospitalId_configurationCode: {
        hospitalId: hospitalA.id,
        configurationCode: "LABORATORY_SERVICE_MAPPING"
      }
    },
    update: {
      configurationCategory: "LABORATORY",
      configurationValue: nextConfigurationValue,
      status: "ACTIVE",
      effectiveFrom: asDateOnly(effectiveFrom),
      effectiveTo: asDateOnly(effectiveTo),
      updatedBy: actor.id,
      version: { increment: 1 }
    },
    create: {
      hospitalId: hospitalA.id,
      configurationCode: "LABORATORY_SERVICE_MAPPING",
      configurationCategory: "LABORATORY",
      configurationValue: nextConfigurationValue,
      status: "ACTIVE",
      effectiveFrom: asDateOnly(effectiveFrom),
      effectiveTo: asDateOnly(effectiveTo),
      createdBy: actor.id
    }
  });

  const patient = await prisma.patient.upsert({
    where: {
      hospitalId_patientId: {
        hospitalId: hospitalA.id,
        patientId: `${QA_PREFIX}-PATIENT`
      }
    },
    update: {
      firstName: "QA",
      lastName: "Sprint8",
      phone: "9000000818",
      status: "active",
      deletedAt: null,
      updatedBy: actor.id
    },
    create: {
      hospitalId: hospitalA.id,
      patientId: `${QA_PREFIX}-PATIENT`,
      firstName: "QA",
      lastName: "Sprint8",
      email: "qa-sprint8-patient@example.com",
      phone: "9000000818",
      dateOfBirth: asDateOnly(new Date(Date.UTC(1990, 0, 1))),
      genderCode: "OTHER",
      address: "QA fixture only",
      status: "active",
      createdBy: actor.id
    }
  });

  await prisma.patientFinancialAccount.upsert({
    where: {
      hospitalId_patientId: {
        hospitalId: hospitalA.id,
        patientId: patient.id
      }
    },
    update: {
      pfaNumber: `${QA_PREFIX}-PFA`,
      status: PfaStatus.ACTIVE,
      deletedAt: null,
      updatedBy: actor.id
    },
    create: {
      hospitalId: hospitalA.id,
      patientId: patient.id,
      pfaNumber: `${QA_PREFIX}-PFA`,
      status: PfaStatus.ACTIVE,
      createdBy: actor.id
    }
  });

  async function upsertOrder(orderNumber: string, labTestId: string) {
    const order = await prisma.labOrder.upsert({
      where: {
        hospitalId_orderNumber: {
          hospitalId: hospitalA.id,
          orderNumber
        }
      },
      update: {
        patientId: patient.id,
        status: LabOrderStatus.ORDERED,
        priority: LabPriority.ROUTINE,
        sampleCollectedAt: null,
        sampleReceivedAt: null,
        testingStartedAt: null,
        completedAt: null,
        cancelledAt: null,
        deletedAt: null,
        notes: "QA Sprint 8 E2E fixture",
        updatedBy: actor.id,
        version: { increment: 1 }
      },
      create: {
        hospitalId: hospitalA.id,
        orderNumber,
        patientId: patient.id,
        status: LabOrderStatus.ORDERED,
        priority: LabPriority.ROUTINE,
        sourceType: "QA",
        sourceReference: orderNumber,
        notes: "QA Sprint 8 E2E fixture",
        createdBy: actor.id
      }
    });

    const labTest = await prisma.labTest.findUniqueOrThrow({ where: { id: labTestId } });
    const item = await prisma.labOrderItem.upsert({
      where: {
        labOrderId_lineNumber: {
          labOrderId: order.id,
          lineNumber: 1
        }
      },
      update: {
        labTestId,
        status: LabOrderItemStatus.ORDERED,
        priceSnapshot: labTest.price,
        testCodeSnapshot: labTest.testCode,
        testNameSnapshot: labTest.name,
        categorySnapshot: labTest.categoryCode,
        sampleCollectedAt: null,
        sampleCollectedById: null,
        sampleReceivedAt: null,
        sampleReceivedById: null,
        testingStartedAt: null,
        completedAt: null,
        cancellationReason: null,
        cancelledAt: null,
        cancelledBy: null,
        updatedBy: actor.id,
        version: { increment: 1 }
      },
      create: {
        labOrderId: order.id,
        labTestId,
        lineNumber: 1,
        status: LabOrderItemStatus.ORDERED,
        priceSnapshot: labTest.price,
        testCodeSnapshot: labTest.testCode,
        testNameSnapshot: labTest.name,
        categorySnapshot: labTest.categoryCode
      }
    });

    await prisma.patientCharge.deleteMany({
      where: {
        hospitalId: hospitalA.id,
        sourceModule: "LABORATORY",
        sourceReference: `${orderNumber}:ITEM:1:LAB`
      }
    });
    await prisma.chargeSheet.deleteMany({
      where: {
        hospitalId: hospitalA.id,
        sourceModule: "LABORATORY",
        sourceReference: `${orderNumber}:ITEM:1:LAB`
      }
    });

    return { order, item };
  }

  const validOrder = await upsertOrder(`${QA_PREFIX}-LAB-ORDER-VALID`, validLabTest.id);
  const missingOrder = await upsertOrder(`${QA_PREFIX}-LAB-ORDER-MISSING`, missingMappingLabTest.id);
  const invalidOrder = await upsertOrder(`${QA_PREFIX}-LAB-ORDER-INVALID`, invalidMappingLabTest.id);

  logger.info(
    {
      hospitalA: hospitalA.hospitalCode,
      hospitalB: hospitalB.hospitalCode,
      labTestCodes: [validLabTest.testCode, missingMappingLabTest.testCode, invalidMappingLabTest.testCode],
      validServiceVersion: {
        serviceCode: validVersion.service.serviceCode,
        versionNumber: validVersion.versionNumber,
        price: validVersion.price.toString()
      },
      alternateVersion: {
        serviceCode: alternateVersion.service.serviceCode,
        versionNumber: alternateVersion.versionNumber,
        price: alternateVersion.price.toString()
      },
      pending: {
        laboratory: pendingLabVersion.versionNumber,
        radiology: pendingRadiologyVersion.versionNumber
      },
      orders: [validOrder.order.orderNumber, missingOrder.order.orderNumber, invalidOrder.order.orderNumber],
      generatedAt: today.toISOString()
    },
    "Sprint 8 controlled E2E QA fixtures ready"
  );
}

if (require.main === module) {
  main()
    .catch((error: unknown) => {
      logger.error({ err: error }, "Sprint 8 controlled E2E QA fixture seed failed");
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
