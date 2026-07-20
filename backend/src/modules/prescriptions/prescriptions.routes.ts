import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { prescriptionsController } from "./prescriptions.controller";
import {
  cancelPrescriptionApiSchema,
  createPrescriptionApiSchema,
  patientPrescriptionApiParamsSchema,
  patientPrescriptionHistoryApiQuerySchema,
  prescriptionIdParamsSchema,
  prescriptionNumberParamsSchema,
  prescriptionSearchApiQuerySchema,
  updatePrescriptionApiSchema
} from "./prescriptions.validators";

export const prescriptionsRouter = Router();
prescriptionsRouter.use(authMiddleware, tenantMiddleware);

prescriptionsRouter.post(
  "/prescriptions",
  requirePermission(PERMISSIONS.PRESCRIPTIONS_CREATE),
  validateRequest({ body: createPrescriptionApiSchema }),
  auditMiddleware("prescriptions.create.request", "prescription"),
  (request, response, next) => {
    prescriptionsController.create(request, response).catch(next);
  }
);

prescriptionsRouter.get(
  "/prescriptions",
  requirePermission(PERMISSIONS.PRESCRIPTIONS_READ),
  validateRequest({ query: prescriptionSearchApiQuerySchema }),
  auditMiddleware("prescriptions.list.request", "prescription"),
  (request, response, next) => {
    prescriptionsController.list(request, response).catch(next);
  }
);

prescriptionsRouter.get(
  "/prescriptions/number/:prescriptionNumber",
  requirePermission(PERMISSIONS.PRESCRIPTIONS_READ),
  validateRequest({ params: prescriptionNumberParamsSchema }),
  auditMiddleware("prescriptions.detail_by_number.request", "prescription"),
  (request, response, next) => {
    prescriptionsController.getByNumber(request, response).catch(next);
  }
);

prescriptionsRouter.get(
  "/prescriptions/:id",
  requirePermission(PERMISSIONS.PRESCRIPTIONS_READ),
  validateRequest({ params: prescriptionIdParamsSchema }),
  auditMiddleware("prescriptions.detail.request", "prescription"),
  (request, response, next) => {
    prescriptionsController.getById(request, response).catch(next);
  }
);

prescriptionsRouter.get(
  "/patients/:patientId/prescriptions",
  requirePermission(PERMISSIONS.PRESCRIPTIONS_READ),
  validateRequest({
    params: patientPrescriptionApiParamsSchema,
    query: patientPrescriptionHistoryApiQuerySchema
  }),
  auditMiddleware("prescriptions.patient_history.request", "prescription"),
  (request, response, next) => {
    prescriptionsController.patientHistory(request, response).catch(next);
  }
);

prescriptionsRouter.put(
  "/prescriptions/:id",
  requirePermission(PERMISSIONS.PRESCRIPTIONS_UPDATE),
  validateRequest({ params: prescriptionIdParamsSchema, body: updatePrescriptionApiSchema }),
  auditMiddleware("prescriptions.update.request", "prescription"),
  (request, response, next) => {
    prescriptionsController.update(request, response).catch(next);
  }
);

prescriptionsRouter.post(
  "/prescriptions/:id/cancel",
  requirePermission(PERMISSIONS.PRESCRIPTIONS_CANCEL),
  validateRequest({ params: prescriptionIdParamsSchema, body: cancelPrescriptionApiSchema }),
  auditMiddleware("prescriptions.cancel.request", "prescription"),
  (request, response, next) => {
    prescriptionsController.cancel(request, response).catch(next);
  }
);
