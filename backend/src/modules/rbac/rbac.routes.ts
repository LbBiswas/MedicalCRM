import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { PERMISSIONS } from "./rbac.constants";
import { rbacController } from "./rbac.controller";

export const rbacRouter = Router();

rbacRouter.use(authMiddleware, tenantMiddleware);

rbacRouter.get(
  "/roles",
  requirePermission(PERMISSIONS.ROLES_READ),
  auditMiddleware("roles.list", "role"),
  (request, response, next) => {
    rbacController.listRoles(request, response).catch(next);
  }
);

rbacRouter.get(
  "/permissions",
  requirePermission(PERMISSIONS.PERMISSIONS_READ),
  auditMiddleware("permissions.list", "permission"),
  (request, response, next) => {
    rbacController.listPermissions(request, response).catch(next);
  }
);
