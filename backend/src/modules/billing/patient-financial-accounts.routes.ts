import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { pendingChargesController } from "./pending-charges.controller";
import {
  pendingChargesParamsSchema,
  pendingChargesQuerySchema
} from "./pending-charges.validators";
import { patientFinancialAccountsController } from "./patient-financial-accounts.controller";
import {
  createPatientFinancialAccountSchema,
  pfaIdParamsSchema,
  pfaPatientIdParamsSchema,
  searchPatientFinancialAccountsSchema,
  updatePatientFinancialAccountStatusSchema
} from "./patient-financial-accounts.validators";

const expectedVersionSchema = updatePatientFinancialAccountStatusSchema
  .pick({ expectedVersion: true })
  .strict();

export const patientFinancialAccountsRouter = Router();
patientFinancialAccountsRouter.use(authMiddleware, tenantMiddleware);

patientFinancialAccountsRouter.post(
  "/billing/patient-financial-accounts/search",
  requirePermission(PERMISSIONS.BILLING_PFA_READ),
  validateRequest({ body: searchPatientFinancialAccountsSchema }),
  auditMiddleware("billing.pfa.search.request", "patient_financial_account"),
  (request, response, next) => {
    patientFinancialAccountsController.search(request, response).catch(next);
  }
);

patientFinancialAccountsRouter.get(
  "/billing/patient-financial-accounts/patient/:patientId",
  requirePermission(PERMISSIONS.BILLING_PFA_READ),
  validateRequest({ params: pfaPatientIdParamsSchema }),
  auditMiddleware("billing.pfa.patient.detail.request", "patient_financial_account"),
  (request, response, next) => {
    patientFinancialAccountsController.getByPatient(request, response).catch(next);
  }
);

patientFinancialAccountsRouter.get(
  "/billing/patient-financial-accounts/:pfaId/pending-charges",
  requirePermission(PERMISSIONS.BILLING_PFA_READ),
  validateRequest({ params: pendingChargesParamsSchema, query: pendingChargesQuerySchema }),
  auditMiddleware("billing.pending_charge.search.request", "pending_charge"),
  (request, response, next) => {
    pendingChargesController.getForPfa(request, response).catch(next);
  }
);

patientFinancialAccountsRouter.get(
  "/billing/patient-financial-accounts/:id",
  requirePermission(PERMISSIONS.BILLING_PFA_READ),
  validateRequest({ params: pfaIdParamsSchema }),
  auditMiddleware("billing.pfa.detail.request", "patient_financial_account"),
  (request, response, next) => {
    patientFinancialAccountsController.get(request, response).catch(next);
  }
);

patientFinancialAccountsRouter.post(
  "/billing/patient-financial-accounts",
  requirePermission(PERMISSIONS.BILLING_PFA_CREATE),
  validateRequest({ body: createPatientFinancialAccountSchema }),
  auditMiddleware("billing.pfa.create.request", "patient_financial_account"),
  (request, response, next) => {
    patientFinancialAccountsController.create(request, response).catch(next);
  }
);

patientFinancialAccountsRouter.patch(
  "/billing/patient-financial-accounts/:id/status",
  requirePermission(PERMISSIONS.BILLING_PFA_UPDATE),
  validateRequest({ params: pfaIdParamsSchema, body: updatePatientFinancialAccountStatusSchema }),
  auditMiddleware("billing.pfa.status.request", "patient_financial_account"),
  (request, response, next) => {
    patientFinancialAccountsController.updateStatus(request, response).catch(next);
  }
);

patientFinancialAccountsRouter.delete(
  "/billing/patient-financial-accounts/:id",
  requirePermission(PERMISSIONS.BILLING_PFA_DELETE),
  validateRequest({ params: pfaIdParamsSchema, body: expectedVersionSchema }),
  auditMiddleware("billing.pfa.delete.request", "patient_financial_account"),
  (request, response, next) => {
    patientFinancialAccountsController.softDelete(request, response).catch(next);
  }
);
