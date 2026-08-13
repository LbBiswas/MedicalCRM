import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { allocationsController } from "./allocations.controller";
import {
  allocationIdParamsSchema,
  allocationLifecycleActionSchema,
  createAllocationSchema,
  searchAllocationsSchema
} from "./payments.validators";

export const allocationsRouter = Router();
allocationsRouter.use(authMiddleware, tenantMiddleware);

allocationsRouter.get(
  "/billing/allocations",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_SEARCH),
  validateRequest({ query: searchAllocationsSchema }),
  auditMiddleware("billing.allocation.search.request", "payment_allocation"),
  (request, response, next) => {
    allocationsController.search(request, response).catch(next);
  }
);

allocationsRouter.get(
  "/billing/allocations/:id",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_READ),
  validateRequest({ params: allocationIdParamsSchema }),
  auditMiddleware("billing.allocation.detail.request", "payment_allocation"),
  (request, response, next) => {
    allocationsController.get(request, response).catch(next);
  }
);

allocationsRouter.post(
  "/billing/allocations",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_ALLOCATE),
  validateRequest({ body: createAllocationSchema }),
  auditMiddleware("billing.allocation.create.request", "payment_allocation"),
  (request, response, next) => {
    allocationsController.create(request, response).catch(next);
  }
);

allocationsRouter.put(
  "/billing/allocations/:id",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_UPDATE),
  validateRequest({ params: allocationIdParamsSchema, body: allocationLifecycleActionSchema }),
  auditMiddleware("billing.allocation.update.request", "payment_allocation"),
  (request, response, next) => {
    allocationsController.update(request, response).catch(next);
  }
);

allocationsRouter.delete(
  "/billing/allocations/:id",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_DELETE),
  validateRequest({ params: allocationIdParamsSchema }),
  auditMiddleware("billing.allocation.delete.request", "payment_allocation"),
  (request, response, next) => {
    allocationsController.delete(request, response).catch(next);
  }
);
