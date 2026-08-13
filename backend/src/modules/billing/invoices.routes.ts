import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { invoicesController } from "./invoices.controller";
import {
  createInvoiceFromChargeSheetSchema,
  invoiceActionSchema,
  invoiceIdParamsSchema,
  searchInvoicesSchema
} from "./invoices.validators";

export const invoicesRouter = Router();
invoicesRouter.use(authMiddleware, tenantMiddleware);

invoicesRouter.post(
  "/billing/invoices/search",
  requirePermission(PERMISSIONS.BILLING_INVOICE_SEARCH),
  validateRequest({ body: searchInvoicesSchema }),
  auditMiddleware("billing.invoice.search.request", "invoice"),
  (request, response, next) => {
    invoicesController.search(request, response).catch(next);
  }
);

invoicesRouter.get(
  "/billing/invoices/:id",
  requirePermission(PERMISSIONS.BILLING_INVOICE_READ),
  validateRequest({ params: invoiceIdParamsSchema }),
  auditMiddleware("billing.invoice.detail.request", "invoice"),
  (request, response, next) => {
    invoicesController.get(request, response).catch(next);
  }
);

invoicesRouter.post(
  "/billing/invoices/from-charge-sheet",
  requirePermission(PERMISSIONS.BILLING_INVOICE_CREATE),
  validateRequest({ body: createInvoiceFromChargeSheetSchema }),
  auditMiddleware("billing.invoice.create.request", "invoice"),
  (request, response, next) => {
    invoicesController.createFromChargeSheet(request, response).catch(next);
  }
);

invoicesRouter.patch(
  "/billing/invoices/:id/cancel",
  requirePermission(PERMISSIONS.BILLING_INVOICE_CANCEL),
  validateRequest({ params: invoiceIdParamsSchema, body: invoiceActionSchema }),
  auditMiddleware("billing.invoice.cancel.request", "invoice"),
  (request, response, next) => {
    invoicesController.cancel(request, response).catch(next);
  }
);

invoicesRouter.patch(
  "/billing/invoices/:id/void",
  requirePermission(PERMISSIONS.BILLING_INVOICE_VOID),
  validateRequest({ params: invoiceIdParamsSchema, body: invoiceActionSchema }),
  auditMiddleware("billing.invoice.void.request", "invoice"),
  (request, response, next) => {
    invoicesController.voidInvoice(request, response).catch(next);
  }
);
