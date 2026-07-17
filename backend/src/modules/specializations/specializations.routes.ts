import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { specializationsController } from "./specializations.controller";
import {
  specializationIdParamsSchema,
  specializationSearchSchema,
  specializationUpdateSchema,
  specializationWriteSchema
} from "./specializations.validators";

export const specializationsRouter = Router();
specializationsRouter.use(authMiddleware, tenantMiddleware);

specializationsRouter.post(
  "/specialization/search",
  requirePermission(PERMISSIONS.SPECIALIZATIONS_READ),
  validateRequest({ body: specializationSearchSchema }),
  auditMiddleware("specializations.search", "specialization"),
  (request, response, next) => {
    specializationsController.search(request, response).catch(next);
  }
);

specializationsRouter.post(
  "/specialization/register",
  requirePermission(PERMISSIONS.SPECIALIZATIONS_CREATE),
  validateRequest({ body: specializationWriteSchema }),
  auditMiddleware("specializations.create.request", "specialization"),
  (request, response, next) => {
    specializationsController.create(request, response).catch(next);
  }
);

specializationsRouter.put(
  "/specialization/:id",
  requirePermission(PERMISSIONS.SPECIALIZATIONS_UPDATE),
  validateRequest({ params: specializationIdParamsSchema, body: specializationUpdateSchema }),
  auditMiddleware("specializations.update.request", "specialization"),
  (request, response, next) => {
    specializationsController.update(request, response).catch(next);
  }
);
