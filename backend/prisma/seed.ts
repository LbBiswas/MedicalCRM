import {
  BillingApprovalStatus,
  BillingCatalogStatus,
  PrismaClient,
  type Prisma
} from "@prisma/client";
import { logger } from "../src/config/logger";
import { passwordService } from "../src/modules/auth/password.service";
import { PERMISSIONS, ROLE_CODES } from "../src/modules/rbac/rbac.constants";
import {
  buildRadiologyBillingCertificationConfigurationValue,
  RADIOLOGY_BILLING_CERTIFICATION_FIXTURE
} from "../src/modules/radiology/radiology-billing-certification-fixture";
import {
  RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CATEGORY,
  RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CODE
} from "../src/modules/radiology/radiology-billing-mapping.repository";

const prisma = new PrismaClient();

const roleDefinitions = [
  { code: ROLE_CODES.SUPER_ADMIN, name: "Super Admin" },
  { code: ROLE_CODES.HOSPITAL_ADMIN, name: "Hospital Admin" },
  { code: ROLE_CODES.DOCTOR, name: "Doctor" },
  { code: ROLE_CODES.NURSE, name: "Nurse" },
  { code: ROLE_CODES.RECEPTIONIST, name: "Receptionist" },
  { code: ROLE_CODES.LAB_STAFF, name: "Lab Staff" },
  { code: ROLE_CODES.PHARMACIST, name: "Pharmacist" },
  { code: ROLE_CODES.BILLING_STAFF, name: "Billing Staff" },
  { code: ROLE_CODES.ACCOUNTANT, name: "Accountant" },
  { code: ROLE_CODES.PATIENT, name: "Patient" },
  { code: ROLE_CODES.AUDITOR, name: "Auditor" }
] as const;

const permissionDefinitions = Object.values(PERMISSIONS).map((code) => {
  const [module, ...actionParts] = code.split(".");
  const permissionModule = module ?? "system";
  const permissionAction = actionParts.join(".");
  return {
    code,
    module: permissionModule,
    action: permissionAction,
    description: `${permissionModule} ${actionParts.join(" ")}`
  };
});

const masterDefinitions = [
  ["GENDER", "MALE", "Male"],
  ["GENDER", "FEMALE", "Female"],
  ["GENDER", "OTHER", "Other"],
  ["DOCUMENT_TYPE", "AADHAAR", "Aadhaar"],
  ["DOCUMENT_TYPE", "PAN", "PAN"],
  ["DOCUMENT_TYPE", "PASSPORT", "Passport"],
  ["BLOOD_TYPE", "A_POSITIVE", "A+"],
  ["BLOOD_TYPE", "A_NEGATIVE", "A-"],
  ["BLOOD_TYPE", "B_POSITIVE", "B+"],
  ["BLOOD_TYPE", "B_NEGATIVE", "B-"],
  ["BLOOD_TYPE", "O_POSITIVE", "O+"],
  ["BLOOD_TYPE", "O_NEGATIVE", "O-"],
  ["BLOOD_TYPE", "AB_POSITIVE", "AB+"],
  ["BLOOD_TYPE", "AB_NEGATIVE", "AB-"],
  ["MEDICINE_CATEGORY", "GENERAL", "General"],
  ["APPOINTMENT_STATUS", "SCHEDULED", "Scheduled"],
  ["APPOINTMENT_STATUS", "CANCELLED", "Cancelled"],
  ["BED_STATUS", "AVAILABLE", "Available"],
  ["BED_STATUS", "OCCUPIED", "Occupied"],
  ["ROOM_TYPE", "ICU", "ICU"],
  ["ROOM_TYPE", "NON_ICU", "Non ICU"],
  ["TEST_CATEGORY", "PATHOLOGY", "Pathology"],
  ["PAYMENT_METHOD", "CASH", "Cash"],
  ["INVOICE_STATUS", "DRAFT", "Draft"],
  ["IPD_ENTRY_TYPE", "NOTE", "Note"]
] as const;

const taxDefinitions = [
  { taxCode: "SGST", taxName: "SGST", rate: 9, description: "State GST" },
  { taxCode: "CGST", taxName: "CGST", rate: 9, description: "Central GST" },
  { taxCode: "IGST", taxName: "IGST", rate: 18, description: "Integrated GST" },
  { taxCode: "SERVICE", taxName: "Service Tax", rate: 5, description: "Service tax" }
] as const;

async function main(): Promise<void> {
  for (const permission of permissionDefinitions) {
    await prisma.permission.upsert({
      where: { code: permission.code },
      update: permission,
      create: permission
    });
  }

  for (const role of roleDefinitions) {
    await prisma.role.upsert({
      where: { code: role.code },
      update: { name: role.name, isSystem: true },
      create: { ...role, isSystem: true }
    });
  }

  const allPermissions = await prisma.permission.findMany();
  const superAdmin = await prisma.role.findUniqueOrThrow({
    where: { code: ROLE_CODES.SUPER_ADMIN }
  });
  const hospitalAdmin = await prisma.role.findUniqueOrThrow({
    where: { code: ROLE_CODES.HOSPITAL_ADMIN }
  });

  for (const role of [superAdmin, hospitalAdmin]) {
    await prisma.rolePermission.createMany({
      data: allPermissions.map((permission) => ({
        roleId: role.id,
        permissionId: permission.id
      })),
      skipDuplicates: true
    });
  }

  const baselineAuthenticatedPermissions = await prisma.permission.findMany({
    where: { code: { in: [PERMISSIONS.AUTH_ME, PERMISSIONS.AUTH_LOGOUT] } }
  });
  const authenticatedRoles = await prisma.role.findMany({
    where: { code: { in: Object.values(ROLE_CODES) } }
  });
  await prisma.rolePermission.createMany({
    data: authenticatedRoles.flatMap((role) =>
      baselineAuthenticatedPermissions.map((permission) => ({
        roleId: role.id,
        permissionId: permission.id
      }))
    ),
    skipDuplicates: true
  });

  const hospital = await prisma.hospital.upsert({
    where: { hospitalCode: "HOSP1" },
    update: { name: "City General Hospital", status: "active" },
    create: { hospitalCode: "HOSP1", name: "City General Hospital" }
  });

  for (const [commonTypeDesc, commonCode, commonDesc] of masterDefinitions) {
    await prisma.commonMaster.upsert({
      where: {
        hospitalId_commonTypeDesc_commonCode: {
          hospitalId: hospital.id,
          commonTypeDesc,
          commonCode
        }
      },
      update: { commonDesc, active: true },
      create: {
        hospitalId: hospital.id,
        commonTypeDesc,
        commonCode,
        commonDesc,
        editable: true,
        active: true
      }
    });
  }

  for (const tax of taxDefinitions) {
    await prisma.tax.upsert({
      where: {
        hospitalId_taxCode_effectiveFrom: {
          hospitalId: hospital.id,
          taxCode: tax.taxCode,
          effectiveFrom: new Date("2026-01-01")
        }
      },
      update: { taxName: tax.taxName, rate: tax.rate, description: tax.description, active: true },
      create: {
        hospitalId: hospital.id,
        taxCode: tax.taxCode,
        taxName: tax.taxName,
        rate: tax.rate,
        description: tax.description,
        active: true,
        effectiveFrom: new Date("2026-01-01")
      }
    });
  }

  if (process.env.NODE_ENV === "production") {
    logger.info("Production seed skipped demo admin creation.");
    return;
  }

  const admin = await prisma.user.upsert({
    where: { username: "admin" },
    update: { status: "active" },
    create: {
      username: "admin",
      email: "admin@example.com",
      fullName: "Development Admin",
      passwordHash: await passwordService.hash("AdminPass123")
    }
  });

  const membership = await prisma.userHospital.upsert({
    where: { userId_hospitalId: { userId: admin.id, hospitalId: hospital.id } },
    update: { status: "active", employeeId: "EMP001" },
    create: { userId: admin.id, hospitalId: hospital.id, employeeId: "EMP001" }
  });

  await prisma.userHospitalRole.createMany({
    data: [{ userHospitalId: membership.id, roleId: superAdmin.id }],
    skipDuplicates: true
  });

  await seedRadiologyBillingCertificationFixture(hospital.id, admin.id);

  logger.info("Sprint 1 IAM seed completed.");
}

async function seedRadiologyBillingCertificationFixture(
  hospitalId: string,
  actorUserId: string
): Promise<void> {
  const fixture = RADIOLOGY_BILLING_CERTIFICATION_FIXTURE;

  const category = await prisma.radiologyServiceCategory.upsert({
    where: {
      hospitalId_categoryNumber: {
        hospitalId,
        categoryNumber: fixture.radiologyCategoryNumber
      }
    },
    update: {
      businessCode: fixture.radiologyCategoryBusinessCode,
      name: fixture.radiologyCategoryName,
      active: true,
      updatedBy: actorUserId
    },
    create: {
      hospitalId,
      categoryNumber: fixture.radiologyCategoryNumber,
      businessCode: fixture.radiologyCategoryBusinessCode,
      name: fixture.radiologyCategoryName,
      description: "QA-only category for Radiology Service Charge browser certification.",
      active: true,
      createdBy: actorUserId
    }
  });

  const existingRadiologyService = await prisma.radiologyService.findFirst({
    where: {
      hospitalId,
      serviceNumber: fixture.preferredRadiologyServiceNumber,
      deletedAt: null
    }
  });

  const radiologyService =
    existingRadiologyService ??
    (await prisma.radiologyService.create({
      data: {
        hospitalId,
        serviceNumber: fixture.preferredRadiologyServiceNumber,
        categoryId: category.id,
        serviceName: fixture.radiologyServiceName,
        shortName: fixture.radiologyServiceShortName,
        clinicalDescription: "QA-only radiology service for Service Charge browser certification.",
        preparationInstructions: "No preparation required for QA fixture.",
        estimatedDurationMinutes: 15,
        turnaroundTimeMinutes: 30,
        defaultPriority: "ROUTINE",
        status: "ACTIVE",
        active: true,
        createdBy: actorUserId
      }
    }));

  if (!radiologyService.active || radiologyService.status !== "ACTIVE") {
    await prisma.radiologyService.update({
      where: { id: radiologyService.id },
      data: {
        active: true,
        status: "ACTIVE",
        updatedBy: actorUserId
      }
    });
  }

  const billingService = await prisma.billingService.upsert({
    where: {
      hospitalId_serviceCode: {
        hospitalId,
        serviceCode: fixture.billingServiceCode
      }
    },
    update: {
      serviceName: fixture.billingServiceName,
      category: fixture.billingServiceCategory,
      status: BillingCatalogStatus.ACTIVE,
      updatedBy: actorUserId
    },
    create: {
      hospitalId,
      serviceCode: fixture.billingServiceCode,
      serviceName: fixture.billingServiceName,
      category: fixture.billingServiceCategory,
      status: BillingCatalogStatus.ACTIVE,
      createdBy: actorUserId
    }
  });

  const billingServiceVersion = await prisma.billingServiceVersion.upsert({
    where: {
      serviceId_versionNumber: {
        serviceId: billingService.id,
        versionNumber: fixture.billingServiceVersionNumber
      }
    },
    update: {
      effectiveFrom: new Date(fixture.effectiveFrom),
      effectiveTo: null,
      price: fixture.price,
      unit: fixture.unit,
      approvalStatus: BillingApprovalStatus.APPROVED,
      updatedBy: actorUserId
    },
    create: {
      serviceId: billingService.id,
      versionNumber: fixture.billingServiceVersionNumber,
      effectiveFrom: new Date(fixture.effectiveFrom),
      effectiveTo: null,
      price: fixture.price,
      unit: fixture.unit,
      approvalStatus: BillingApprovalStatus.APPROVED,
      createdBy: actorUserId
    }
  });

  const currentConfiguration = await prisma.billingConfiguration.findUnique({
    where: {
      hospitalId_configurationCode: {
        hospitalId,
        configurationCode: RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CODE
      }
    }
  });

  const configurationValue = buildRadiologyBillingCertificationConfigurationValue(
    currentConfiguration?.configurationValue,
    {
      configurationKey: radiologyService.serviceNumber,
      radiologyServiceNumber: radiologyService.serviceNumber,
      billingServiceId: billingService.id,
      billingServiceVersionId: billingServiceVersion.id,
      serviceVersionId: billingServiceVersion.id,
      businessIdentifier: billingService.serviceCode,
      status: "ACTIVE",
      effectiveFrom: fixture.effectiveFrom,
      effectiveTo: fixture.effectiveTo,
      priority: 0,
      fixturePurpose: "Sprint8_3C_3A Radiology Service Charge browser QA certification"
    }
  ) as unknown as Prisma.InputJsonValue;

  if (
    currentConfiguration &&
    !isSameRadiologyBillingConfiguration(
      currentConfiguration,
      configurationValue,
      fixture.effectiveFrom
    )
  ) {
    await prisma.billingConfiguration.update({
      where: { id: currentConfiguration.id },
      data: {
        configurationCategory: RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CATEGORY,
        configurationValue,
        status: "ACTIVE",
        effectiveFrom: new Date(fixture.effectiveFrom),
        effectiveTo: null,
        updatedBy: actorUserId,
        version: { increment: 1 }
      }
    });
  } else if (!currentConfiguration) {
    await prisma.billingConfiguration.create({
      data: {
        hospitalId,
        configurationCode: RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CODE,
        configurationCategory: RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CATEGORY,
        configurationValue,
        status: "ACTIVE",
        effectiveFrom: new Date(fixture.effectiveFrom),
        effectiveTo: null,
        createdBy: actorUserId
      }
    });
  }

  logger.info(
    {
      radiologyServiceNumber: radiologyService.serviceNumber,
      billingServiceCode: billingService.serviceCode,
      billingServiceVersionNumber: billingServiceVersion.versionNumber
    },
    "Radiology billing certification fixture ready"
  );
}

function isSameRadiologyBillingConfiguration(
  currentConfiguration: {
    readonly configurationCategory: string;
    readonly configurationValue: unknown;
    readonly status: string;
    readonly effectiveFrom: Date | null;
    readonly effectiveTo: Date | null;
  },
  nextValue: Prisma.InputJsonValue,
  effectiveFrom: string
): boolean {
  return (
    currentConfiguration.configurationCategory ===
      RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CATEGORY &&
    currentConfiguration.status === "ACTIVE" &&
    currentConfiguration.effectiveFrom?.toISOString().slice(0, 10) === effectiveFrom &&
    currentConfiguration.effectiveTo === null &&
    stableStringify(currentConfiguration.configurationValue) === stableStringify(nextValue)
  );
}

function stableStringify(value: unknown): string {
  return JSON.stringify(sortJsonValue(value));
}

function sortJsonValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortJsonValue);
  if (!value || typeof value !== "object") return value;
  return Object.keys(value)
    .sort()
    .reduce<Record<string, unknown>>((sorted, key) => {
      sorted[key] = sortJsonValue((value as Record<string, unknown>)[key]);
      return sorted;
    }, {});
}

main()
  .catch((error: unknown) => {
    logger.error({ err: error }, "Sprint 1 IAM seed failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
