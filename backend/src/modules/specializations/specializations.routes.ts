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
  specializationRestSearchSchema,
  specializationRestUpdateSchema,
  specializationRestWriteSchema,
  specializationSearchSchema,
  specializationStatusSchema,
  specializationUpdateSchema,
  specializationWriteSchema
} from "./specializations.validators";

export const specializationsRouter = Router();
specializationsRouter.use(authMiddleware, tenantMiddleware);

specializationsRouter.get(
  "/specializations",
  requirePermission(PERMISSIONS.SPECIALIZATIONS_READ),
  validateRequest({ query: specializationRestSearchSchema }),
  auditMiddleware("specializations.search", "specialization"),
  (request, response, next) => {
    specializationsController.searchRest(request, response).catch(next);
  }
);

specializationsRouter.post(
  "/specializations",
  requirePermission(PERMISSIONS.SPECIALIZATIONS_CREATE),
  validateRequest({ body: specializationRestWriteSchema }),
  auditMiddleware("specializations.create.request", "specialization"),
  (request, response, next) => {
    specializationsController.createRest(request, response).catch(next);
  }
);

specializationsRouter.get(
  "/specializations/:id",
  requirePermission(PERMISSIONS.SPECIALIZATIONS_READ),
  validateRequest({ params: specializationIdParamsSchema }),
  auditMiddleware("specializations.read", "specialization"),
  (request, response, next) => {
    specializationsController.get(request, response).catch(next);
  }
);

specializationsRouter.put(
  "/specializations/:id",
  requirePermission(PERMISSIONS.SPECIALIZATIONS_UPDATE),
  validateRequest({ params: specializationIdParamsSchema, body: specializationRestUpdateSchema }),
  auditMiddleware("specializations.update.request", "specialization"),
  (request, response, next) => {
    specializationsController.updateRest(request, response).catch(next);
  }
);

specializationsRouter.patch(
  "/specializations/:id/status",
  requirePermission(PERMISSIONS.SPECIALIZATIONS_UPDATE),
  validateRequest({ params: specializationIdParamsSchema, body: specializationStatusSchema }),
  auditMiddleware("specializations.status.request", "specialization"),
  (request, response, next) => {
    specializationsController.updateStatus(request, response).catch(next);
  }
);

specializationsRouter.delete(
  "/specializations/:id",
  requirePermission(PERMISSIONS.SPECIALIZATIONS_DELETE),
  validateRequest({ params: specializationIdParamsSchema }),
  auditMiddleware("specializations.delete.request", "specialization"),
  (request, response, next) => {
    specializationsController.softDelete(request, response).catch(next);
  }
);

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
