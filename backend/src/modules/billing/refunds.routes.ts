import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { refundsController } from "./refunds.controller";
import {
  createRefundSchema,
  refundIdParamsSchema,
  refundLifecycleActionSchema,
  searchRefundsSchema
} from "./refunds.validators";

export const refundsRouter = Router();
refundsRouter.use(authMiddleware, tenantMiddleware);

refundsRouter.post(
  "/billing/refunds/search",
  requirePermission(PERMISSIONS.BILLING_REFUND_SEARCH),
  validateRequest({ body: searchRefundsSchema }),
  auditMiddleware("billing.refund.search.request", "refund"),
  (request, response, next) => {
    refundsController.search(request, response).catch(next);
  }
);

refundsRouter.get(
  "/billing/refunds",
  requirePermission(PERMISSIONS.BILLING_REFUND_SEARCH),
  validateRequest({ query: searchRefundsSchema }),
  auditMiddleware("billing.refund.search.request", "refund"),
  (request, response, next) => {
    refundsController.search(request, response).catch(next);
  }
);

refundsRouter.get(
  "/billing/refunds/:id",
  requirePermission(PERMISSIONS.BILLING_REFUND_READ),
  validateRequest({ params: refundIdParamsSchema }),
  auditMiddleware("billing.refund.detail.request", "refund"),
  (request, response, next) => {
    refundsController.get(request, response).catch(next);
  }
);

refundsRouter.post(
  "/billing/refunds",
  requirePermission(PERMISSIONS.BILLING_REFUND_CREATE),
  validateRequest({ body: createRefundSchema }),
  auditMiddleware("billing.refund.create.request", "refund"),
  (request, response, next) => {
    refundsController.create(request, response).catch(next);
  }
);

refundsRouter.post(
  "/billing/refunds/:id/approve",
  requirePermission(PERMISSIONS.BILLING_REFUND_CREATE),
  validateRequest({ params: refundIdParamsSchema, body: refundLifecycleActionSchema }),
  auditMiddleware("billing.refund.approve.request", "refund"),
  (request, response, next) => {
    refundsController.approve(request, response).catch(next);
  }
);

refundsRouter.post(
  "/billing/refunds/:id/reject",
  requirePermission(PERMISSIONS.BILLING_REFUND_CREATE),
  validateRequest({ params: refundIdParamsSchema, body: refundLifecycleActionSchema }),
  auditMiddleware("billing.refund.reject.request", "refund"),
  (request, response, next) => {
    refundsController.reject(request, response).catch(next);
  }
);

refundsRouter.post(
  "/billing/refunds/:id/process",
  requirePermission(PERMISSIONS.BILLING_REFUND_CREATE),
  validateRequest({ params: refundIdParamsSchema, body: refundLifecycleActionSchema }),
  auditMiddleware("billing.refund.process.request", "refund"),
  (request, response, next) => {
    refundsController.process(request, response).catch(next);
  }
);
