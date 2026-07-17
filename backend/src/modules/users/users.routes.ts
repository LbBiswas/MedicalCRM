import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { usersController } from "./users.controller";
import {
  assignHospitalRolesSchema,
  createUserSchema,
  listUsersQuerySchema,
  updateUserSchema,
  userIdParamsSchema
} from "./users.validators";

export const usersRouter = Router();

usersRouter.use(authMiddleware, tenantMiddleware);

usersRouter.get(
  "/users",
  requirePermission(PERMISSIONS.USERS_READ),
  validateRequest({ query: listUsersQuerySchema }),
  auditMiddleware("users.list", "user"),
  (request, response, next) => {
    usersController.list(request, response).catch(next);
  }
);

usersRouter.post(
  "/users",
  requirePermission(PERMISSIONS.USERS_CREATE),
  validateRequest({ body: createUserSchema }),
  auditMiddleware("users.create.request", "user"),
  (request, response, next) => {
    usersController.create(request, response).catch(next);
  }
);

usersRouter.get(
  "/users/:id",
  requirePermission(PERMISSIONS.USERS_READ),
  validateRequest({ params: userIdParamsSchema }),
  auditMiddleware("users.read", "user"),
  (request, response, next) => {
    usersController.get(request, response).catch(next);
  }
);

usersRouter.patch(
  "/users/:id",
  requirePermission(PERMISSIONS.USERS_UPDATE),
  validateRequest({ params: userIdParamsSchema, body: updateUserSchema }),
  auditMiddleware("users.update.request", "user"),
  (request, response, next) => {
    usersController.update(request, response).catch(next);
  }
);

usersRouter.patch(
  "/users/:id/activate",
  requirePermission(PERMISSIONS.USERS_UPDATE),
  validateRequest({ params: userIdParamsSchema }),
  auditMiddleware("users.activate.request", "user"),
  (request, response, next) => {
    usersController.activate(request, response).catch(next);
  }
);

usersRouter.patch(
  "/users/:id/deactivate",
  requirePermission(PERMISSIONS.USERS_UPDATE),
  validateRequest({ params: userIdParamsSchema }),
  auditMiddleware("users.deactivate.request", "user"),
  (request, response, next) => {
    usersController.deactivate(request, response).catch(next);
  }
);

usersRouter.delete(
  "/users/:id",
  requirePermission(PERMISSIONS.USERS_DELETE),
  validateRequest({ params: userIdParamsSchema }),
  auditMiddleware("users.delete.request", "user"),
  (request, response, next) => {
    usersController.softDelete(request, response).catch(next);
  }
);

usersRouter.put(
  "/users/:id/hospital-roles",
  requirePermission(PERMISSIONS.USERS_MANAGE_ROLES),
  validateRequest({ params: userIdParamsSchema, body: assignHospitalRolesSchema }),
  auditMiddleware("users.roles.assign.request", "user"),
  (request, response, next) => {
    usersController.assignHospitalRoles(request, response).catch(next);
  }
);
