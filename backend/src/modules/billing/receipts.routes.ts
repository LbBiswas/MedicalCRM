import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { receiptsController } from "./receipts.controller";
import {
  createReceiptSchema,
  receiptIdParamsSchema,
  receiptNumberParamsSchema,
  reprintReceiptSchema,
  searchReceiptsSchema
} from "./receipts.validators";

export const receiptsRouter = Router();
receiptsRouter.use(authMiddleware, tenantMiddleware);

receiptsRouter.post(
  "/billing/receipts/search",
  requirePermission(PERMISSIONS.BILLING_RECEIPT_SEARCH),
  validateRequest({ body: searchReceiptsSchema }),
  auditMiddleware("billing.receipt.search.request", "receipt"),
  (request, response, next) => {
    receiptsController.search(request, response).catch(next);
  }
);

receiptsRouter.get(
  "/billing/receipts",
  requirePermission(PERMISSIONS.BILLING_RECEIPT_SEARCH),
  validateRequest({ query: searchReceiptsSchema }),
  auditMiddleware("billing.receipt.search.request", "receipt"),
  (request, response, next) => {
    receiptsController.search(request, response).catch(next);
  }
);

receiptsRouter.get(
  "/billing/receipts/number/:receiptNumber",
  requirePermission(PERMISSIONS.BILLING_RECEIPT_READ),
  validateRequest({ params: receiptNumberParamsSchema }),
  auditMiddleware("billing.receipt.number.request", "receipt"),
  (request, response, next) => {
    receiptsController.getByReceiptNumber(request, response).catch(next);
  }
);

receiptsRouter.get(
  "/billing/receipts/:id",
  requirePermission(PERMISSIONS.BILLING_RECEIPT_READ),
  validateRequest({ params: receiptIdParamsSchema }),
  auditMiddleware("billing.receipt.detail.request", "receipt"),
  (request, response, next) => {
    receiptsController.get(request, response).catch(next);
  }
);

receiptsRouter.post(
  "/billing/receipts",
  requirePermission(PERMISSIONS.BILLING_RECEIPT_CREATE),
  validateRequest({ body: createReceiptSchema }),
  auditMiddleware("billing.receipt.create.request", "receipt"),
  (request, response, next) => {
    receiptsController.create(request, response).catch(next);
  }
);

receiptsRouter.post(
  "/billing/receipts/:id/reprint",
  requirePermission(PERMISSIONS.BILLING_RECEIPT_REPRINT),
  validateRequest({ params: receiptIdParamsSchema, body: reprintReceiptSchema }),
  auditMiddleware("billing.receipt.reprint.request", "receipt"),
  (request, response, next) => {
    receiptsController.reprint(request, response).catch(next);
  }
);
