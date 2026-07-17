import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { doctorsController } from "./doctors.controller";
import {
  doctorIdParamsSchema,
  doctorSearchSchema,
  doctorStatsParamsSchema,
  doctorUpdateSchema,
  doctorWriteSchema
} from "./doctors.validators";

export const doctorsRouter = Router();
doctorsRouter.use(authMiddleware, tenantMiddleware);

doctorsRouter.post(
  "/doctor/search",
  requirePermission(PERMISSIONS.DOCTORS_READ),
  validateRequest({ body: doctorSearchSchema }),
  auditMiddleware("doctors.search", "doctor_profile"),
  (request, response, next) => {
    doctorsController.search(request, response).catch(next);
  }
);

doctorsRouter.get(
  "/doctor/stats/:hospitalId",
  requirePermission(PERMISSIONS.DOCTORS_READ),
  validateRequest({ params: doctorStatsParamsSchema }),
  auditMiddleware("doctors.stats", "doctor_profile"),
  (request, response, next) => {
    doctorsController.stats(request, response).catch(next);
  }
);

doctorsRouter.get(
  "/doctor/:id",
  requirePermission(PERMISSIONS.DOCTORS_READ),
  validateRequest({ params: doctorIdParamsSchema }),
  auditMiddleware("doctors.read", "doctor_profile"),
  (request, response, next) => {
    doctorsController.get(request, response).catch(next);
  }
);

doctorsRouter.post(
  "/doctor/register",
  requirePermission(PERMISSIONS.DOCTORS_CREATE),
  validateRequest({ body: doctorWriteSchema }),
  auditMiddleware("doctors.create.request", "doctor_profile"),
  (request, response, next) => {
    doctorsController.create(request, response).catch(next);
  }
);

doctorsRouter.put(
  "/doctor/update/:id",
  requirePermission(PERMISSIONS.DOCTORS_UPDATE),
  validateRequest({ params: doctorIdParamsSchema, body: doctorUpdateSchema }),
  auditMiddleware("doctors.update.request", "doctor_profile"),
  (request, response, next) => {
    doctorsController.update(request, response).catch(next);
  }
);

doctorsRouter.delete(
  "/doctor/:id",
  requirePermission(PERMISSIONS.DOCTORS_DELETE),
  validateRequest({ params: doctorIdParamsSchema }),
  auditMiddleware("doctors.delete.request", "doctor_profile"),
  (request, response, next) => {
    doctorsController.softDelete(request, response).catch(next);
  }
);
