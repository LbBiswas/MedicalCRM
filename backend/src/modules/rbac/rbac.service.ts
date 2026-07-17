import { RbacRepository } from "./rbac.repository";

export class RbacService {
  public constructor(private readonly rbacRepository = new RbacRepository()) {}

  public async listRoles() {
    const roles = await this.rbacRepository.listRoles();
    return roles.map((role) => ({
      id: role.id,
      code: role.code,
      name: role.name,
      description: role.description,
      isSystem: role.isSystem,
      permissions: role.permissions.map((rolePermission) => rolePermission.permission.code)
    }));
  }

  public async listPermissions() {
    const permissions = await this.rbacRepository.listPermissions();
    return permissions.map((permission) => ({
      id: permission.id,
      code: permission.code,
      module: permission.module,
      action: permission.action,
      description: permission.description
    }));
  }
}

export const rbacService = new RbacService();
