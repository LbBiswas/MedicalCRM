import type { MasterDataPermissionAction } from "./master-data.types";

export type MasterDataPermissionSet = Readonly<Record<MasterDataPermissionAction, string>>;

export function buildMasterDataPermissions(resource: string): MasterDataPermissionSet {
  const normalizedResource = resource.trim();
  return {
    create: `${normalizedResource}.create`,
    read: `${normalizedResource}.read`,
    update: `${normalizedResource}.update`,
    delete: `${normalizedResource}.delete`
  };
}
