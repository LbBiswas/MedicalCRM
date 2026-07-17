import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { medicalRecordController } from "./medical-records.controller";
import {
  medicalRecordAmendmentBodySchema,
  medicalRecordIdParamsSchema,
  medicalRecordLockRequestSchema,
  medicalRecordRegisterRequestSchema,
  medicalRecordSearchQuerySchema,
  medicalRecordUpdateRequestSchema
} from "./medical-records.validators";

export const medicalRecordsRouter = Router();
medicalRecordsRouter.use(authMiddleware, tenantMiddleware);

medicalRecordsRouter.get(
  "/medical-records",
  requirePermission(PERMISSIONS.MEDICAL_RECORDS_READ),
  validateRequest({ query: medicalRecordSearchQuerySchema }),
  auditMiddleware("medical_records.search.request", "medical_record"),
  (request, response, next) => {
    medicalRecordController.search(request, response).catch(next);
  }
);

medicalRecordsRouter.post(
  "/medical-records/register",
  requirePermission(PERMISSIONS.MEDICAL_RECORDS_CREATE),
  validateRequest({ body: medicalRecordRegisterRequestSchema }),
  auditMiddleware("medical_records.register.request", "medical_record"),
  (request, response, next) => {
    medicalRecordController.register(request, response).catch(next);
  }
);

medicalRecordsRouter.get(
  "/medical-records/:id",
  requirePermission(PERMISSIONS.MEDICAL_RECORDS_READ),
  validateRequest({ params: medicalRecordIdParamsSchema }),
  auditMiddleware("medical_records.detail.request", "medical_record"),
  (request, response, next) => {
    medicalRecordController.getDetail(request, response).catch(next);
  }
);

medicalRecordsRouter.patch(
  "/medical-records/:id",
  requirePermission(PERMISSIONS.MEDICAL_RECORDS_UPDATE),
  validateRequest({ params: medicalRecordIdParamsSchema, body: medicalRecordUpdateRequestSchema }),
  auditMiddleware("medical_records.update.request", "medical_record"),
  (request, response, next) => {
    medicalRecordController.update(request, response).catch(next);
  }
);

medicalRecordsRouter.post(
  "/medical-records/:id/lock",
  requirePermission(PERMISSIONS.MEDICAL_RECORDS_LOCK),
  validateRequest({ params: medicalRecordIdParamsSchema, body: medicalRecordLockRequestSchema }),
  auditMiddleware("medical_records.lock.request", "medical_record"),
  (request, response, next) => {
    medicalRecordController.lock(request, response).catch(next);
  }
);

medicalRecordsRouter.post(
  "/medical-records/:id/amendments",
  requirePermission(PERMISSIONS.MEDICAL_RECORDS_AMEND),
  validateRequest({ params: medicalRecordIdParamsSchema, body: medicalRecordAmendmentBodySchema }),
  auditMiddleware("medical_records.amend.request", "medical_record"),
  (request, response, next) => {
    medicalRecordController.amend(request, response).catch(next);
  }
);
