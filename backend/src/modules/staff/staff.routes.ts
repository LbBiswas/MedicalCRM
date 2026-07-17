import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { staffController } from "./staff.controller";
import {
  staffIdParamsSchema,
  staffListQuerySchema,
  staffUpdateSchema,
  staffWriteSchema
} from "./staff.validators";

export const staffRouter = Router();
staffRouter.use(authMiddleware, tenantMiddleware);

staffRouter.get(
  "/staff",
  requirePermission(PERMISSIONS.STAFF_READ),
  validateRequest({ query: staffListQuerySchema }),
  auditMiddleware("staff.list", "staff_profile"),
  (request, response, next) => {
    staffController.list(request, response).catch(next);
  }
);

staffRouter.post(
  "/staff",
  requirePermission(PERMISSIONS.STAFF_CREATE),
  validateRequest({ body: staffWriteSchema }),
  auditMiddleware("staff.create.request", "staff_profile"),
  (request, response, next) => {
    staffController.create(request, response).catch(next);
  }
);

staffRouter.patch(
  "/staff/:id",
  requirePermission(PERMISSIONS.STAFF_UPDATE),
  validateRequest({ params: staffIdParamsSchema, body: staffUpdateSchema }),
  auditMiddleware("staff.update.request", "staff_profile"),
  (request, response, next) => {
    staffController.update(request, response).catch(next);
  }
);
