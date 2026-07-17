import { prisma } from "../../database/prisma";

export class RbacRepository {
  public listRoles() {
    return prisma.role.findMany({
      orderBy: { code: "asc" },
      include: { permissions: { include: { permission: true } } }
    });
  }

  public listPermissions() {
    return prisma.permission.findMany({
      orderBy: [{ module: "asc" }, { action: "asc" }, { code: "asc" }]
    });
  }
}
