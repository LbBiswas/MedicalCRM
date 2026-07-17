import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { patientsController } from "./patients.controller";
import {
  patientIdParamsSchema,
  patientRegisterSchema,
  patientSearchSchema,
  patientUpdateSchema
} from "./patients.validators";

export const patientsRouter = Router();
patientsRouter.use(authMiddleware, tenantMiddleware);

patientsRouter.post(
  "/patients/search",
  requirePermission(PERMISSIONS.PATIENTS_READ),
  validateRequest({ body: patientSearchSchema }),
  auditMiddleware("patients.search", "patient"),
  (request, response, next) => {
    patientsController.search(request, response).catch(next);
  }
);

patientsRouter.get(
  "/patients/fetch-by-id/:id",
  requirePermission(PERMISSIONS.PATIENTS_READ),
  validateRequest({ params: patientIdParamsSchema }),
  auditMiddleware("patients.fetch.request", "patient"),
  (request, response, next) => {
    patientsController.get(request, response).catch(next);
  }
);

patientsRouter.post(
  "/patients/register",
  requirePermission(PERMISSIONS.PATIENTS_CREATE),
  validateRequest({ body: patientRegisterSchema }),
  auditMiddleware("patients.register.request", "patient"),
  (request, response, next) => {
    patientsController.register(request, response).catch(next);
  }
);

patientsRouter.put(
  "/patients/:id",
  requirePermission(PERMISSIONS.PATIENTS_UPDATE),
  validateRequest({ params: patientIdParamsSchema, body: patientUpdateSchema }),
  auditMiddleware("patients.update.request", "patient"),
  (request, response, next) => {
    patientsController.update(request, response).catch(next);
  }
);

patientsRouter.delete(
  "/patients/:id",
  requirePermission(PERMISSIONS.PATIENTS_DELETE),
  validateRequest({ params: patientIdParamsSchema }),
  auditMiddleware("patients.delete.request", "patient"),
  (request, response, next) => {
    patientsController.softDelete(request, response).catch(next);
  }
);
