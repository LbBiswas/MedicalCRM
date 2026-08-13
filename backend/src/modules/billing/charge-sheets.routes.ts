import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { chargeSheetsController } from "./charge-sheets.controller";
import {
  chargeSheetIdParamsSchema,
  chargeSheetVersionSchema,
  createChargeSheetSchema,
  searchChargeSheetsSchema,
  updateChargeSheetSchema
} from "./charge-sheets.validators";

export const chargeSheetsRouter = Router();
chargeSheetsRouter.use(authMiddleware, tenantMiddleware);

chargeSheetsRouter.post(
  "/billing/charge-sheets/search",
  requirePermission(PERMISSIONS.BILLING_CHARGE_SHEET_READ),
  validateRequest({ body: searchChargeSheetsSchema }),
  auditMiddleware("billing.charge_sheet.search.request", "charge_sheet"),
  (request, response, next) => {
    chargeSheetsController.search(request, response).catch(next);
  }
);

chargeSheetsRouter.get(
  "/billing/charge-sheets/:id",
  requirePermission(PERMISSIONS.BILLING_CHARGE_SHEET_READ),
  validateRequest({ params: chargeSheetIdParamsSchema }),
  auditMiddleware("billing.charge_sheet.detail.request", "charge_sheet"),
  (request, response, next) => {
    chargeSheetsController.get(request, response).catch(next);
  }
);

chargeSheetsRouter.post(
  "/billing/charge-sheets",
  requirePermission(PERMISSIONS.BILLING_CHARGE_SHEET_CREATE),
  validateRequest({ body: createChargeSheetSchema }),
  auditMiddleware("billing.charge_sheet.create.request", "charge_sheet"),
  (request, response, next) => {
    chargeSheetsController.create(request, response).catch(next);
  }
);

chargeSheetsRouter.put(
  "/billing/charge-sheets/:id",
  requirePermission(PERMISSIONS.BILLING_CHARGE_SHEET_UPDATE),
  validateRequest({ params: chargeSheetIdParamsSchema, body: updateChargeSheetSchema }),
  auditMiddleware("billing.charge_sheet.update.request", "charge_sheet"),
  (request, response, next) => {
    chargeSheetsController.update(request, response).catch(next);
  }
);

chargeSheetsRouter.patch(
  "/billing/charge-sheets/:id/submit",
  requirePermission(PERMISSIONS.BILLING_CHARGE_SHEET_UPDATE),
  validateRequest({ params: chargeSheetIdParamsSchema, body: chargeSheetVersionSchema }),
  auditMiddleware("billing.charge_sheet.submit.request", "charge_sheet"),
  (request, response, next) => {
    chargeSheetsController.submit(request, response).catch(next);
  }
);

chargeSheetsRouter.patch(
  "/billing/charge-sheets/:id/verify",
  requirePermission(PERMISSIONS.BILLING_CHARGE_SHEET_FINALIZE),
  validateRequest({ params: chargeSheetIdParamsSchema, body: chargeSheetVersionSchema }),
  auditMiddleware("billing.charge_sheet.verify.request", "charge_sheet"),
  (request, response, next) => {
    chargeSheetsController.verify(request, response).catch(next);
  }
);

chargeSheetsRouter.patch(
  "/billing/charge-sheets/:id/post",
  requirePermission(PERMISSIONS.BILLING_CHARGE_SHEET_FINALIZE),
  validateRequest({ params: chargeSheetIdParamsSchema, body: chargeSheetVersionSchema }),
  auditMiddleware("billing.charge_sheet.post.request", "charge_sheet"),
  (request, response, next) => {
    chargeSheetsController.post(request, response).catch(next);
  }
);

chargeSheetsRouter.delete(
  "/billing/charge-sheets/:id",
  requirePermission(PERMISSIONS.BILLING_CHARGE_SHEET_DELETE),
  validateRequest({ params: chargeSheetIdParamsSchema, body: chargeSheetVersionSchema }),
  auditMiddleware("billing.charge_sheet.delete.request", "charge_sheet"),
  (request, response, next) => {
    chargeSheetsController.softDelete(request, response).catch(next);
  }
);
