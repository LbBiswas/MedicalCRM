import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { mastersController } from "./masters.controller";
import {
  createMasterSchema,
  listMastersSchema,
  masterIdParamsSchema,
  masterTypeParamsSchema,
  updateMasterSchema
} from "./masters.validators";

export const mastersRouter = Router();
mastersRouter.use(authMiddleware, tenantMiddleware);

mastersRouter.get(
  "/commons/fetch-by-types/:type",
  requirePermission(PERMISSIONS.MASTERS_READ),
  validateRequest({ params: masterTypeParamsSchema, query: listMastersSchema }),
  auditMiddleware("masters.list", "common_master"),
  (request, response, next) => {
    mastersController.list(request, response).catch(next);
  }
);

mastersRouter.post(
  "/commons/fetch-by-types/:type",
  requirePermission(PERMISSIONS.MASTERS_CREATE),
  validateRequest({ params: masterTypeParamsSchema, body: createMasterSchema }),
  auditMiddleware("masters.create.request", "common_master"),
  (request, response, next) => {
    mastersController.create(request, response).catch(next);
  }
);

mastersRouter.patch(
  "/commons/:id",
  requirePermission(PERMISSIONS.MASTERS_UPDATE),
  validateRequest({ params: masterIdParamsSchema, body: updateMasterSchema }),
  auditMiddleware("masters.update.request", "common_master"),
  (request, response, next) => {
    mastersController.update(request, response).catch(next);
  }
);
