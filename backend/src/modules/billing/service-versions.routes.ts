import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { billingServiceVersionsController } from "./service-versions.controller";
import { searchBillingServiceVersionsSchema } from "./service-versions.validators";

export const billingServiceVersionsRouter = Router();
billingServiceVersionsRouter.use(authMiddleware, tenantMiddleware);

billingServiceVersionsRouter.post(
  "/billing/service-versions/search",
  requirePermission(PERMISSIONS.BILLING_SERVICE_VERSION_SEARCH),
  validateRequest({ body: searchBillingServiceVersionsSchema }),
  auditMiddleware("billing.service_version.search.request", "billing_service_version"),
  (request, response, next) => {
    billingServiceVersionsController.search(request, response).catch(next);
  }
);
