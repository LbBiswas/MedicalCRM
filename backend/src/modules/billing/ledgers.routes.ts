import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { ledgersController } from "./ledgers.controller";
import {
  ledgerIdParamsSchema,
  ledgerSourceParamsSchema,
  searchLedgerSchema
} from "./ledgers.validators";

export const ledgersRouter = Router();
ledgersRouter.use(authMiddleware, tenantMiddleware);

ledgersRouter.get(
  "/billing/ledger",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_READ),
  validateRequest({ query: searchLedgerSchema }),
  auditMiddleware("billing.ledger.search.request", "ledger"),
  (request, response, next) => {
    ledgersController.search(request, response).catch(next);
  }
);

ledgersRouter.get(
  "/billing/ledger/:id",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_READ),
  validateRequest({ params: ledgerIdParamsSchema }),
  auditMiddleware("billing.ledger.detail.request", "ledger"),
  (request, response, next) => {
    ledgersController.get(request, response).catch(next);
  }
);

ledgersRouter.get(
  "/billing/ledger/source/:aggregate/:aggregateId",
  requirePermission(PERMISSIONS.BILLING_PAYMENT_READ),
  validateRequest({ params: ledgerSourceParamsSchema }),
  auditMiddleware("billing.ledger.source.request", "ledger"),
  (request, response, next) => {
    ledgersController.getBySource(request, response).catch(next);
  }
);
