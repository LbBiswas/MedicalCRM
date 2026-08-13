import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { paymentsController } from "./payments.controller";
import {
  allocatePaymentSchema,
  createPaymentSchema,
  paymentIdParamsSchema,
  paymentLifecycleActionSchema,
  searchPaymentsSchema
} from "./payments.validators";

export const paymentsRouter = Router();
paymentsRouter.use(authMiddleware, tenantMiddleware);

paymentsRouter.post(
  "/billing/payments/search",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_SEARCH),
  validateRequest({ body: searchPaymentsSchema }),
  auditMiddleware("billing.payment.search.request", "payment"),
  (request, response, next) => {
    paymentsController.search(request, response).catch(next);
  }
);

paymentsRouter.get(
  "/billing/payments",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_SEARCH),
  validateRequest({ query: searchPaymentsSchema }),
  auditMiddleware("billing.payment.search.request", "payment"),
  (request, response, next) => {
    paymentsController.search(request, response).catch(next);
  }
);

paymentsRouter.get(
  "/billing/payments/:id",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_READ),
  validateRequest({ params: paymentIdParamsSchema }),
  auditMiddleware("billing.payment.detail.request", "payment"),
  (request, response, next) => {
    paymentsController.get(request, response).catch(next);
  }
);

paymentsRouter.post(
  "/billing/payments",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_CREATE),
  validateRequest({ body: createPaymentSchema }),
  auditMiddleware("billing.payment.create.request", "payment"),
  (request, response, next) => {
    paymentsController.create(request, response).catch(next);
  }
);

paymentsRouter.post(
  "/billing/payments/:id/allocations",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_ALLOCATE),
  validateRequest({ params: paymentIdParamsSchema, body: allocatePaymentSchema }),
  auditMiddleware("billing.payment.allocate.request", "payment_allocation"),
  (request, response, next) => {
    paymentsController.allocate(request, response).catch(next);
  }
);

paymentsRouter.post(
  "/billing/payments/:id/complete",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_UPDATE),
  validateRequest({ params: paymentIdParamsSchema, body: paymentLifecycleActionSchema }),
  auditMiddleware("billing.payment.complete.request", "payment"),
  (request, response, next) => {
    paymentsController.complete(request, response).catch(next);
  }
);

paymentsRouter.post(
  "/billing/payments/:id/cancel",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_UPDATE),
  validateRequest({ params: paymentIdParamsSchema, body: paymentLifecycleActionSchema }),
  auditMiddleware("billing.payment.cancel.request", "payment"),
  (request, response, next) => {
    paymentsController.cancel(request, response).catch(next);
  }
);

paymentsRouter.post(
  "/billing/payments/:id/void",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_UPDATE),
  validateRequest({ params: paymentIdParamsSchema, body: paymentLifecycleActionSchema }),
  auditMiddleware("billing.payment.void.request", "payment"),
  (request, response, next) => {
    paymentsController.voidPayment(request, response).catch(next);
  }
);

paymentsRouter.post(
  "/billing/payments/:id/fail",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_UPDATE),
  validateRequest({ params: paymentIdParamsSchema, body: paymentLifecycleActionSchema }),
  auditMiddleware("billing.payment.fail.request", "payment"),
  (request, response, next) => {
    paymentsController.fail(request, response).catch(next);
  }
);
