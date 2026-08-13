import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { adjustmentsController } from "./adjustments.controller";
import {
  adjustmentIdParamsSchema,
  createAdjustmentSchema,
  searchAdjustmentsSchema
} from "./adjustments.validators";

export const adjustmentsRouter = Router();
adjustmentsRouter.use(authMiddleware, tenantMiddleware);

adjustmentsRouter.post(
  "/billing/adjustments/search",
  requirePermission(PERMISSIONS.BILLING_ADJUSTMENT_SEARCH),
  validateRequest({ body: searchAdjustmentsSchema }),
  auditMiddleware("billing.adjustment.search.request", "adjustment"),
  (request, response, next) => {
    adjustmentsController.search(request, response).catch(next);
  }
);

adjustmentsRouter.get(
  "/billing/adjustments/:id",
  requirePermission(PERMISSIONS.BILLING_ADJUSTMENT_READ),
  validateRequest({ params: adjustmentIdParamsSchema }),
  auditMiddleware("billing.adjustment.detail.request", "adjustment"),
  (request, response, next) => {
    adjustmentsController.get(request, response).catch(next);
  }
);

adjustmentsRouter.post(
  "/billing/adjustments",
  requirePermission(PERMISSIONS.BILLING_ADJUSTMENT_CREATE),
  validateRequest({ body: createAdjustmentSchema }),
  auditMiddleware("billing.adjustment.create.request", "adjustment"),
  (request, response, next) => {
    adjustmentsController.create(request, response).catch(next);
  }
);
