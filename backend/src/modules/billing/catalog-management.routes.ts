import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { billingCatalogManagementController } from "./catalog-management.controller";
import {
  billingServiceCodeParamsSchema,
  billingServiceVersionParamsSchema,
  billingPendingApprovalSummaryQuerySchema,
  createBillingServiceSchema,
  createBillingServiceVersionSchema,
  rejectBillingServiceVersionSchema,
  searchBillingServicesSchema,
  updateBillingServiceSchema
} from "./catalog-management.validators";

export const billingCatalogManagementRouter = Router();
billingCatalogManagementRouter.use(authMiddleware, tenantMiddleware);

billingCatalogManagementRouter.post(
  "/billing/services/search",
  requirePermission(PERMISSIONS.BILLING_SERVICE_READ),
  validateRequest({ body: searchBillingServicesSchema }),
  auditMiddleware("billing.catalog.service.search.request", "billing_service"),
  (request, response, next) => {
    billingCatalogManagementController.search(request, response).catch(next);
  }
);

billingCatalogManagementRouter.get(
  "/billing/services/pending-approval-summary",
  requirePermission(PERMISSIONS.BILLING_SERVICE_VERSION_READ),
  validateRequest({ query: billingPendingApprovalSummaryQuerySchema }),
  auditMiddleware("billing.catalog.service_version.pending_summary.request", "billing_service_version"),
  (request, response, next) => {
    billingCatalogManagementController.pendingApprovalSummary(request, response).catch(next);
  }
);

billingCatalogManagementRouter.post(
  "/billing/services",
  requirePermission(PERMISSIONS.BILLING_SERVICE_CREATE),
  validateRequest({ body: createBillingServiceSchema }),
  auditMiddleware("billing.catalog.service.create.request", "billing_service"),
  (request, response, next) => {
    billingCatalogManagementController.create(request, response).catch(next);
  }
);

billingCatalogManagementRouter.get(
  "/billing/services/:serviceCode",
  requirePermission(PERMISSIONS.BILLING_SERVICE_READ),
  validateRequest({ params: billingServiceCodeParamsSchema }),
  auditMiddleware("billing.catalog.service.detail.request", "billing_service"),
  (request, response, next) => {
    billingCatalogManagementController.get(request, response).catch(next);
  }
);

billingCatalogManagementRouter.patch(
  "/billing/services/:serviceCode",
  requirePermission(PERMISSIONS.BILLING_SERVICE_UPDATE),
  validateRequest({ params: billingServiceCodeParamsSchema, body: updateBillingServiceSchema }),
  auditMiddleware("billing.catalog.service.update.request", "billing_service"),
  (request, response, next) => {
    billingCatalogManagementController.update(request, response).catch(next);
  }
);

billingCatalogManagementRouter.get(
  "/billing/services/:serviceCode/versions",
  requirePermission(PERMISSIONS.BILLING_SERVICE_VERSION_READ),
  validateRequest({ params: billingServiceCodeParamsSchema }),
  auditMiddleware("billing.catalog.service_version.history.request", "billing_service_version"),
  (request, response, next) => {
    billingCatalogManagementController.get(request, response).catch(next);
  }
);

billingCatalogManagementRouter.post(
  "/billing/services/:serviceCode/versions",
  requirePermission(PERMISSIONS.BILLING_SERVICE_VERSION_CREATE),
  validateRequest({
    params: billingServiceCodeParamsSchema,
    body: createBillingServiceVersionSchema
  }),
  auditMiddleware("billing.catalog.service_version.create.request", "billing_service_version"),
  (request, response, next) => {
    billingCatalogManagementController.createVersion(request, response).catch(next);
  }
);

billingCatalogManagementRouter.post(
  "/billing/services/:serviceCode/versions/:versionNumber/submit",
  requirePermission(PERMISSIONS.BILLING_SERVICE_VERSION_SUBMIT),
  validateRequest({ params: billingServiceVersionParamsSchema }),
  auditMiddleware("billing.catalog.service_version.submit.request", "billing_service_version"),
  (request, response, next) => {
    billingCatalogManagementController.submitVersion(request, response).catch(next);
  }
);

billingCatalogManagementRouter.post(
  "/billing/services/:serviceCode/versions/:versionNumber/approve",
  requirePermission(PERMISSIONS.BILLING_SERVICE_VERSION_APPROVE),
  validateRequest({ params: billingServiceVersionParamsSchema }),
  auditMiddleware("billing.catalog.service_version.approve.request", "billing_service_version"),
  (request, response, next) => {
    billingCatalogManagementController.approveVersion(request, response).catch(next);
  }
);

billingCatalogManagementRouter.post(
  "/billing/services/:serviceCode/versions/:versionNumber/reject",
  requirePermission(PERMISSIONS.BILLING_SERVICE_VERSION_REJECT),
  validateRequest({
    params: billingServiceVersionParamsSchema,
    body: rejectBillingServiceVersionSchema
  }),
  auditMiddleware("billing.catalog.service_version.reject.request", "billing_service_version"),
  (request, response, next) => {
    billingCatalogManagementController.rejectVersion(request, response).catch(next);
  }
);

billingCatalogManagementRouter.post(
  "/billing/services/:serviceCode/versions/:versionNumber/activate",
  requirePermission(PERMISSIONS.BILLING_SERVICE_VERSION_ACTIVATE),
  validateRequest({ params: billingServiceVersionParamsSchema }),
  auditMiddleware("billing.catalog.service_version.activate.request", "billing_service_version"),
  (request, response, next) => {
    billingCatalogManagementController.activateVersion(request, response).catch(next);
  }
);

billingCatalogManagementRouter.post(
  "/billing/services/:serviceCode/versions/:versionNumber/deactivate",
  requirePermission(PERMISSIONS.BILLING_SERVICE_VERSION_DEACTIVATE),
  validateRequest({ params: billingServiceVersionParamsSchema }),
  auditMiddleware("billing.catalog.service_version.deactivate.request", "billing_service_version"),
  (request, response, next) => {
    billingCatalogManagementController.deactivateVersion(request, response).catch(next);
  }
);
