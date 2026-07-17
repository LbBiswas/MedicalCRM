import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { taxesController } from "./taxes.controller";
import {
  activeTaxQuerySchema,
  createTaxSchema,
  taxIdParamsSchema,
  updateTaxSchema
} from "./taxes.validators";

export const taxesRouter = Router();
taxesRouter.use(authMiddleware, tenantMiddleware);

taxesRouter.get(
  "/tax/active",
  requirePermission(PERMISSIONS.TAXES_READ),
  validateRequest({ query: activeTaxQuerySchema }),
  auditMiddleware("taxes.active", "tax"),
  (request, response, next) => {
    taxesController.active(request, response).catch(next);
  }
);

taxesRouter.post(
  "/tax",
  requirePermission(PERMISSIONS.TAXES_CREATE),
  validateRequest({ body: createTaxSchema }),
  auditMiddleware("taxes.create.request", "tax"),
  (request, response, next) => {
    taxesController.create(request, response).catch(next);
  }
);

taxesRouter.patch(
  "/tax/:id",
  requirePermission(PERMISSIONS.TAXES_UPDATE),
  validateRequest({ params: taxIdParamsSchema, body: updateTaxSchema }),
  auditMiddleware("taxes.update.request", "tax"),
  (request, response, next) => {
    taxesController.update(request, response).catch(next);
  }
);
