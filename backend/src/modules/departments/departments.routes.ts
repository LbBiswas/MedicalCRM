import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { departmentsController } from "./departments.controller";
import {
  departmentHospitalParamsSchema,
  departmentIdParamsSchema,
  departmentRestSearchSchema,
  departmentRestUpdateSchema,
  departmentRestWriteSchema,
  departmentSearchSchema,
  departmentStatusSchema,
  departmentUpdateSchema,
  departmentWriteSchema
} from "./departments.validators";

export const departmentsRouter = Router();
departmentsRouter.use(authMiddleware, tenantMiddleware);

departmentsRouter.get(
  "/departments",
  requirePermission(PERMISSIONS.DEPARTMENTS_READ),
  validateRequest({ query: departmentRestSearchSchema }),
  auditMiddleware("departments.search", "department"),
  (request, response, next) => {
    departmentsController.searchRest(request, response).catch(next);
  }
);

departmentsRouter.post(
  "/departments",
  requirePermission(PERMISSIONS.DEPARTMENTS_CREATE),
  validateRequest({ body: departmentRestWriteSchema }),
  auditMiddleware("departments.create.request", "department"),
  (request, response, next) => {
    departmentsController.createRest(request, response).catch(next);
  }
);

departmentsRouter.get(
  "/departments/:id",
  requirePermission(PERMISSIONS.DEPARTMENTS_READ),
  validateRequest({ params: departmentIdParamsSchema }),
  auditMiddleware("departments.read", "department"),
  (request, response, next) => {
    departmentsController.get(request, response).catch(next);
  }
);

departmentsRouter.put(
  "/departments/:id",
  requirePermission(PERMISSIONS.DEPARTMENTS_UPDATE),
  validateRequest({ params: departmentIdParamsSchema, body: departmentRestUpdateSchema }),
  auditMiddleware("departments.update.request", "department"),
  (request, response, next) => {
    departmentsController.updateRest(request, response).catch(next);
  }
);

departmentsRouter.patch(
  "/departments/:id/status",
  requirePermission(PERMISSIONS.DEPARTMENTS_UPDATE),
  validateRequest({ params: departmentIdParamsSchema, body: departmentStatusSchema }),
  auditMiddleware("departments.status.request", "department"),
  (request, response, next) => {
    departmentsController.updateStatus(request, response).catch(next);
  }
);

departmentsRouter.delete(
  "/departments/:id",
  requirePermission(PERMISSIONS.DEPARTMENTS_DELETE),
  validateRequest({ params: departmentIdParamsSchema }),
  auditMiddleware("departments.delete.request", "department"),
  (request, response, next) => {
    departmentsController.softDelete(request, response).catch(next);
  }
);

departmentsRouter.post(
  "/department/search",
  requirePermission(PERMISSIONS.DEPARTMENTS_READ),
  validateRequest({ body: departmentSearchSchema }),
  auditMiddleware("departments.search", "department"),
  (request, response, next) => {
    departmentsController.search(request, response).catch(next);
  }
);

departmentsRouter.get(
  "/department/by-hospital/:hospitalId",
  requirePermission(PERMISSIONS.DEPARTMENTS_READ),
  validateRequest({ params: departmentHospitalParamsSchema }),
  auditMiddleware("departments.by_hospital", "department"),
  (request, response, next) => {
    departmentsController.byHospital(request, response).catch(next);
  }
);

departmentsRouter.get(
  "/department/:id",
  requirePermission(PERMISSIONS.DEPARTMENTS_READ),
  validateRequest({ params: departmentIdParamsSchema }),
  auditMiddleware("departments.read", "department"),
  (request, response, next) => {
    departmentsController.get(request, response).catch(next);
  }
);

departmentsRouter.post(
  "/department",
  requirePermission(PERMISSIONS.DEPARTMENTS_CREATE),
  validateRequest({ body: departmentWriteSchema }),
  auditMiddleware("departments.create.request", "department"),
  (request, response, next) => {
    departmentsController.create(request, response).catch(next);
  }
);

departmentsRouter.put(
  "/department/:id",
  requirePermission(PERMISSIONS.DEPARTMENTS_UPDATE),
  validateRequest({ params: departmentIdParamsSchema, body: departmentUpdateSchema }),
  auditMiddleware("departments.update.request", "department"),
  (request, response, next) => {
    departmentsController.update(request, response).catch(next);
  }
);

departmentsRouter.delete(
  "/department/:id",
  requirePermission(PERMISSIONS.DEPARTMENTS_DELETE),
  validateRequest({ params: departmentIdParamsSchema }),
  auditMiddleware("departments.delete.request", "department"),
  (request, response, next) => {
    departmentsController.softDelete(request, response).catch(next);
  }
);
