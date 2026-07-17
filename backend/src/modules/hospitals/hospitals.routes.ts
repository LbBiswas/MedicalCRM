import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { hospitalsController } from "./hospitals.controller";
import {
  createHospitalSchema,
  hospitalIdParamsSchema,
  listHospitalsQuerySchema,
  updateHospitalSchema,
  userHospitalsParamsSchema
} from "./hospitals.validators";

export const hospitalsRouter = Router();

hospitalsRouter.get(
  "/user-hospitals/:username/hospitals",
  authMiddleware,
  validateRequest({ params: userHospitalsParamsSchema }),
  auditMiddleware("hospitals.user_memberships", "hospital"),
  (request, response, next) => {
    hospitalsController.userHospitals(request, response).catch(next);
  }
);

hospitalsRouter.use(authMiddleware, tenantMiddleware);

hospitalsRouter.get(
  "/hospitals",
  requirePermission(PERMISSIONS.HOSPITALS_READ),
  validateRequest({ query: listHospitalsQuerySchema }),
  auditMiddleware("hospitals.list", "hospital"),
  (request, response, next) => {
    hospitalsController.list(request, response).catch(next);
  }
);

hospitalsRouter.post(
  "/hospital",
  requirePermission(PERMISSIONS.HOSPITALS_CREATE),
  validateRequest({ body: createHospitalSchema }),
  auditMiddleware("hospitals.create.request", "hospital"),
  (request, response, next) => {
    hospitalsController.create(request, response).catch(next);
  }
);

hospitalsRouter.get(
  "/hospitals/:id",
  requirePermission(PERMISSIONS.HOSPITALS_READ),
  validateRequest({ params: hospitalIdParamsSchema }),
  auditMiddleware("hospitals.read", "hospital"),
  (request, response, next) => {
    hospitalsController.get(request, response).catch(next);
  }
);

hospitalsRouter.patch(
  "/hospitals/:id",
  requirePermission(PERMISSIONS.HOSPITALS_UPDATE),
  validateRequest({ params: hospitalIdParamsSchema, body: updateHospitalSchema }),
  auditMiddleware("hospitals.update.request", "hospital"),
  (request, response, next) => {
    hospitalsController.update(request, response).catch(next);
  }
);

hospitalsRouter.patch(
  "/hospitals/:id/deactivate",
  requirePermission(PERMISSIONS.HOSPITALS_UPDATE),
  validateRequest({ params: hospitalIdParamsSchema }),
  auditMiddleware("hospitals.deactivate.request", "hospital"),
  (request, response, next) => {
    hospitalsController.deactivate(request, response).catch(next);
  }
);
