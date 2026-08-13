import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { logger } from "../src/config/logger";
import { passwordService } from "../src/modules/auth/password.service";
import { PERMISSIONS } from "../src/modules/rbac/rbac.constants";

const prisma = new PrismaClient();

const CERTIFICATION_PASSWORD = "CertPass123!";

export const CERTIFICATION_ROLES = {
  CATALOG_MANAGER: {
    code: "CERT_CATALOG_MANAGER",
    name: "Certification Catalog Manager",
    permissions: [
      PERMISSIONS.AUTH_ME,
      PERMISSIONS.AUTH_LOGOUT,
      PERMISSIONS.BILLING_SERVICE_VERSION_SEARCH,
      PERMISSIONS.BILLING_SERVICE_READ,
      PERMISSIONS.BILLING_SERVICE_CREATE,
      PERMISSIONS.BILLING_SERVICE_UPDATE,
      PERMISSIONS.BILLING_SERVICE_VERSION_READ,
      PERMISSIONS.BILLING_SERVICE_VERSION_CREATE,
      PERMISSIONS.BILLING_SERVICE_VERSION_UPDATE,
      PERMISSIONS.BILLING_SERVICE_VERSION_SUBMIT
    ]
  },
  FINANCE_APPROVER: {
    code: "CERT_FINANCE_APPROVER",
    name: "Certification Finance Approver",
    permissions: [
      PERMISSIONS.AUTH_ME,
      PERMISSIONS.AUTH_LOGOUT,
      PERMISSIONS.BILLING_SERVICE_VERSION_SEARCH,
      PERMISSIONS.BILLING_SERVICE_READ,
      PERMISSIONS.BILLING_SERVICE_VERSION_READ,
      PERMISSIONS.BILLING_SERVICE_VERSION_APPROVE,
      PERMISSIONS.BILLING_SERVICE_VERSION_REJECT,
      PERMISSIONS.BILLING_SERVICE_VERSION_ACTIVATE,
      PERMISSIONS.BILLING_SERVICE_VERSION_DEACTIVATE
    ]
  },
  LIMITED_VIEWER: {
    code: "CERT_LIMITED_BILLING_VIEWER",
    name: "Certification Limited Billing Viewer",
    permissions: [
      PERMISSIONS.AUTH_ME,
      PERMISSIONS.AUTH_LOGOUT,
      PERMISSIONS.BILLING_SERVICE_READ,
      PERMISSIONS.BILLING_SERVICE_VERSION_READ
    ]
  }
} as const;

export const CERTIFICATION_USERS = [
  {
    username: "catalog.manager",
    email: "catalog.manager@example.com",
    fullName: "Certification Catalog Manager",
    employeeId: "CERT-CAT-001",
    roleCode: CERTIFICATION_ROLES.CATALOG_MANAGER.code
  },
  {
    username: "finance.approver",
    email: "finance.approver@example.com",
    fullName: "Certification Finance Approver",
    employeeId: "CERT-FIN-001",
    roleCode: CERTIFICATION_ROLES.FINANCE_APPROVER.code
  },
  {
    username: "billing.viewer",
    email: "billing.viewer@example.com",
    fullName: "Certification Limited User",
    employeeId: "CERT-VIEW-001",
    roleCode: CERTIFICATION_ROLES.LIMITED_VIEWER.code
  }
] as const;

async function upsertPermission(code: string) {
  const [module, ...actionParts] = code.split(".");
  return prisma.permission.upsert({
    where: { code },
    update: {
      module: module ?? "system",
      action: actionParts.join("."),
      description: `${module ?? "system"} ${actionParts.join(" ")}`
    },
    create: {
      code,
      module: module ?? "system",
      action: actionParts.join("."),
      description: `${module ?? "system"} ${actionParts.join(" ")}`
    }
  });
}

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Certification actor seeding is disabled in production.");
  }

  const hospital = await prisma.hospital.findUniqueOrThrow({
    where: { hospitalCode: "HOSP1" }
  });

  const permissionCodes = new Set<string>();
  for (const role of Object.values(CERTIFICATION_ROLES)) {
    for (const permission of role.permissions) permissionCodes.add(permission);
  }

  const permissions = await Promise.all(Array.from(permissionCodes).map(upsertPermission));
  const permissionByCode = new Map(permissions.map((permission) => [permission.code, permission]));

  const roleByCode = new Map<string, { id: string; code: string }>();
  for (const roleDefinition of Object.values(CERTIFICATION_ROLES)) {
    const role = await prisma.role.upsert({
      where: { code: roleDefinition.code },
      update: {
        name: roleDefinition.name,
        description: "Controlled QA certification role for Sprint 8.3C.6A actor/RBAC remediation.",
        isSystem: false
      },
      create: {
        code: roleDefinition.code,
        name: roleDefinition.name,
        description: "Controlled QA certification role for Sprint 8.3C.6A actor/RBAC remediation.",
        isSystem: false
      }
    });

    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: roleDefinition.permissions.map((permissionCode) => ({
        roleId: role.id,
        permissionId: permissionByCode.get(permissionCode)?.id ?? ""
      })),
      skipDuplicates: true
    });

    roleByCode.set(role.code, role);
  }

  const passwordHash = await passwordService.hash(CERTIFICATION_PASSWORD);

  for (const actor of CERTIFICATION_USERS) {
    const user = await prisma.user.upsert({
      where: { username: actor.username },
      update: {
        email: actor.email,
        fullName: actor.fullName,
        status: "active",
        passwordHash,
        failedLoginCount: 0,
        lockedUntil: null,
        deletedAt: null
      },
      create: {
        username: actor.username,
        email: actor.email,
        fullName: actor.fullName,
        status: "active",
        passwordHash
      }
    });

    const membership = await prisma.userHospital.upsert({
      where: { userId_hospitalId: { userId: user.id, hospitalId: hospital.id } },
      update: {
        status: "active",
        employeeId: actor.employeeId
      },
      create: {
        userId: user.id,
        hospitalId: hospital.id,
        employeeId: actor.employeeId,
        status: "active"
      }
    });

    const role = roleByCode.get(actor.roleCode);
    if (!role) throw new Error(`Certification role not found: ${actor.roleCode}`);

    await prisma.userHospitalRole.deleteMany({ where: { userHospitalId: membership.id } });
    await prisma.userHospitalRole.create({
      data: {
        userHospitalId: membership.id,
        roleId: role.id
      }
    });

    await prisma.refreshToken.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: new Date() }
    });
  }

  const summary = await prisma.user.findMany({
    where: { email: { in: CERTIFICATION_USERS.map((actor) => actor.email) } },
    select: {
      username: true,
      email: true,
      fullName: true,
      status: true,
      memberships: {
        select: {
          hospital: { select: { hospitalCode: true, name: true } },
          status: true,
          roles: { select: { role: { select: { code: true, name: true } } } }
        }
      }
    },
    orderBy: { username: "asc" }
  });

  logger.info(
    { certificationPassword: CERTIFICATION_PASSWORD, users: summary },
    "Sprint 8.3C.6A certification actors ready"
  );
}

if (require.main === module) {
  main()
    .catch((error: unknown) => {
      logger.error({ err: error }, "Sprint 8.3C.6A certification actor seed failed");
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
