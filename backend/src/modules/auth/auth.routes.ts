import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { authController } from "./auth.controller";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  logoutSchema,
  refreshSchema,
  resetPasswordSchema
} from "./auth.validators";

export const authRouter = Router();

authRouter.post(
  "/auth/login",
  validateRequest({ body: loginSchema }),
  (request, response, next) => {
    authController.login(request, response).catch(next);
  }
);

authRouter.post(
  "/auth/refresh",
  validateRequest({ body: refreshSchema }),
  (request, response, next) => {
    authController.refresh(request, response).catch(next);
  }
);

authRouter.post(
  "/auth/forgot-password",
  validateRequest({ body: forgotPasswordSchema }),
  (request, response, next) => {
    authController.forgotPassword(request, response).catch(next);
  }
);

authRouter.get(
  "/auth/me",
  authMiddleware,
  tenantMiddleware,
  requirePermission(PERMISSIONS.AUTH_ME),
  auditMiddleware("auth.me", "user"),
  (request, response, next) => {
    authController.me(request, response).catch(next);
  }
);

authRouter.post(
  "/auth/logout",
  authMiddleware,
  tenantMiddleware,
  requirePermission(PERMISSIONS.AUTH_LOGOUT),
  validateRequest({ body: logoutSchema }),
  auditMiddleware("auth.logout.request", "session"),
  (request, response, next) => {
    authController.logout(request, response).catch(next);
  }
);

authRouter.post(
  "/auth/change-password",
  authMiddleware,
  tenantMiddleware,
  requirePermission(PERMISSIONS.AUTH_ME),
  validateRequest({ body: changePasswordSchema }),
  auditMiddleware("auth.password.change.request", "user"),
  (request, response, next) => {
    authController.changePassword(request, response).catch(next);
  }
);

authRouter.post(
  "/auth/reset-password",
  authMiddleware,
  tenantMiddleware,
  requirePermission(PERMISSIONS.USERS_UPDATE),
  validateRequest({ body: resetPasswordSchema }),
  auditMiddleware("auth.password.reset.request", "user"),
  (request, response, next) => {
    authController.resetPassword(request, response).catch(next);
  }
);
