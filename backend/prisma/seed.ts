import { PrismaClient } from "@prisma/client";
import { logger } from "../src/config/logger";
import { passwordService } from "../src/modules/auth/password.service";
import { PERMISSIONS, ROLE_CODES } from "../src/modules/rbac/rbac.constants";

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

  logger.info("Sprint 1 IAM seed completed.");
}

main()
  .catch((error: unknown) => {
    logger.error({ err: error }, "Sprint 1 IAM seed failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
