import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { radiologyController } from "./radiology.controller";
import {
  approveRadiologyResultSchema,
  cancelRadiologyOrderSchema,
  createRadiologyOrderSchema,
  createRadiologyTestSchema,
  enterRadiologyResultSchema,
  patientRadiologyHistoryParamsSchema,
  patientRadiologyHistoryQuerySchema,
  radiologyEntityIdParamsSchema,
  radiologyOrderIdentifierParamsSchema,
  searchRadiologyOrdersSchema,
  searchRadiologyTestsSchema,
  updateRadiologyOrderStatusSchema,
  updateRadiologyResultSchema,
  updateRadiologyTestSchema
} from "./radiology.validators";
import {
  createRadiologyServiceCategorySchema as createServiceCategorySchema,
  createRadiologyServiceSchema as createServiceSchema,
  deactivateRadiologyServiceMasterSchema,
  radiologyServiceMasterIdParamsSchema as serviceMasterIdParamsSchema,
  radiologyServiceIdentifierParamsSchema as serviceIdentifierParamsSchema,
  searchRadiologyServiceCategoriesSchema as searchServiceCategoriesSchema,
  searchRadiologyServicesSchema as searchServicesSchema,
  updateRadiologyServiceCategorySchema as updateServiceCategorySchema,
  updateRadiologyServiceSchema as updateServiceSchema
} from "./radiology-service-master.validators";
import {
  deactivateRadiologyBillingMappingSchema,
  radiologyBillingMappingParamsSchema,
  radiologyBillingMappingResolutionQuerySchema,
  upsertRadiologyBillingMappingSchema
} from "./radiology-billing-mapping.validators";

export const radiologyRouter = Router();
radiologyRouter.use(authMiddleware, tenantMiddleware);

radiologyRouter.post(
  "/radiology/service-categories/search",
  requirePermission(PERMISSIONS.RADIOLOGY_SERVICE_MASTER_READ),
  validateRequest({ body: searchServiceCategoriesSchema }),
  auditMiddleware("radiology.service_categories.search.request", "radiology_service_category"),
  (request, response, next) =>
    radiologyController.searchServiceCategories(request, response).catch(next)
);

radiologyRouter.get(
  "/radiology/service-categories/:id",
  requirePermission(PERMISSIONS.RADIOLOGY_SERVICE_MASTER_READ),
  validateRequest({ params: serviceMasterIdParamsSchema }),
  auditMiddleware("radiology.service_categories.detail.request", "radiology_service_category"),
  (request, response, next) => radiologyController.getServiceCategory(request, response).catch(next)
);

radiologyRouter.post(
  "/radiology/service-categories",
  requirePermission(PERMISSIONS.RADIOLOGY_SERVICE_CATEGORY_MANAGE),
  validateRequest({ body: createServiceCategorySchema }),
  auditMiddleware("radiology.service_categories.create.request", "radiology_service_category"),
  (request, response, next) =>
    radiologyController.createServiceCategory(request, response).catch(next)
);

radiologyRouter.put(
  "/radiology/service-categories/:id",
  requirePermission(PERMISSIONS.RADIOLOGY_SERVICE_CATEGORY_MANAGE),
  validateRequest({ params: serviceMasterIdParamsSchema, body: updateServiceCategorySchema }),
  auditMiddleware("radiology.service_categories.update.request", "radiology_service_category"),
  (request, response, next) =>
    radiologyController.updateServiceCategory(request, response).catch(next)
);

radiologyRouter.patch(
  "/radiology/service-categories/:id/deactivate",
  requirePermission(PERMISSIONS.RADIOLOGY_SERVICE_CATEGORY_MANAGE),
  validateRequest({
    params: serviceMasterIdParamsSchema,
    body: deactivateRadiologyServiceMasterSchema
  }),
  auditMiddleware("radiology.service_categories.deactivate.request", "radiology_service_category"),
  (request, response, next) =>
    radiologyController.deactivateServiceCategory(request, response).catch(next)
);

radiologyRouter.patch(
  "/radiology/service-categories/:id/reactivate",
  requirePermission(PERMISSIONS.RADIOLOGY_SERVICE_CATEGORY_MANAGE),
  validateRequest({
    params: serviceMasterIdParamsSchema,
    body: deactivateRadiologyServiceMasterSchema
  }),
  auditMiddleware("radiology.service_categories.reactivate.request", "radiology_service_category"),
  (request, response, next) =>
    radiologyController.reactivateServiceCategory(request, response).catch(next)
);

radiologyRouter.post(
  "/radiology/services/search",
  requirePermission(PERMISSIONS.RADIOLOGY_SERVICE_MASTER_READ),
  validateRequest({ body: searchServicesSchema }),
  auditMiddleware("radiology.services.search.request", "radiology_service"),
  (request, response, next) => radiologyController.searchServices(request, response).catch(next)
);

radiologyRouter.get(
  "/radiology/services/:id/billing-mapping",
  requirePermission(PERMISSIONS.BILLING_SERVICE_VERSION_SEARCH),
  validateRequest({
    params: radiologyBillingMappingParamsSchema,
    query: radiologyBillingMappingResolutionQuerySchema
  }),
  auditMiddleware("radiology.billing_mapping.detail.request", "radiology_billing_mapping"),
  (request, response, next) =>
    radiologyController.getServiceBillingMapping(request, response).catch(next)
);

radiologyRouter.put(
  "/radiology/services/:id/billing-mapping",
  requirePermission(PERMISSIONS.MASTERS_UPDATE),
  validateRequest({
    params: radiologyBillingMappingParamsSchema,
    body: upsertRadiologyBillingMappingSchema
  }),
  auditMiddleware("radiology.billing_mapping.upsert.request", "radiology_billing_mapping"),
  (request, response, next) =>
    radiologyController.upsertServiceBillingMapping(request, response).catch(next)
);

radiologyRouter.patch(
  "/radiology/services/:id/billing-mapping/deactivate",
  requirePermission(PERMISSIONS.MASTERS_UPDATE),
  validateRequest({
    params: radiologyBillingMappingParamsSchema,
    body: deactivateRadiologyBillingMappingSchema
  }),
  auditMiddleware("radiology.billing_mapping.deactivate.request", "radiology_billing_mapping"),
  (request, response, next) =>
    radiologyController.deactivateServiceBillingMapping(request, response).catch(next)
);

radiologyRouter.get(
  "/radiology/services/:id",
  requirePermission(PERMISSIONS.RADIOLOGY_SERVICE_MASTER_READ),
  validateRequest({ params: serviceIdentifierParamsSchema }),
  auditMiddleware("radiology.services.detail.request", "radiology_service"),
  (request, response, next) =>
    radiologyController.getServiceMasterRecord(request, response).catch(next)
);

radiologyRouter.post(
  "/radiology/services",
  requirePermission(PERMISSIONS.RADIOLOGY_SERVICE_MASTER_CREATE),
  validateRequest({ body: createServiceSchema }),
  auditMiddleware("radiology.services.create.request", "radiology_service"),
  (request, response, next) =>
    radiologyController.createServiceMasterRecord(request, response).catch(next)
);

radiologyRouter.put(
  "/radiology/services/:id",
  requirePermission(PERMISSIONS.RADIOLOGY_SERVICE_MASTER_UPDATE),
  validateRequest({ params: serviceMasterIdParamsSchema, body: updateServiceSchema }),
  auditMiddleware("radiology.services.update.request", "radiology_service"),
  (request, response, next) =>
    radiologyController.updateServiceMasterRecord(request, response).catch(next)
);

radiologyRouter.patch(
  "/radiology/services/:id/deactivate",
  requirePermission(PERMISSIONS.RADIOLOGY_SERVICE_MASTER_DEACTIVATE),
  validateRequest({
    params: serviceMasterIdParamsSchema,
    body: deactivateRadiologyServiceMasterSchema
  }),
  auditMiddleware("radiology.services.deactivate.request", "radiology_service"),
  (request, response, next) =>
    radiologyController.deactivateServiceMasterRecord(request, response).catch(next)
);

radiologyRouter.patch(
  "/radiology/services/:id/reactivate",
  requirePermission(PERMISSIONS.RADIOLOGY_SERVICE_MASTER_UPDATE),
  validateRequest({
    params: serviceMasterIdParamsSchema,
    body: deactivateRadiologyServiceMasterSchema
  }),
  auditMiddleware("radiology.services.reactivate.request", "radiology_service"),
  (request, response, next) =>
    radiologyController.reactivateServiceMasterRecord(request, response).catch(next)
);

radiologyRouter.post(
  "/radiology/tests/search",
  requirePermission(PERMISSIONS.RADIOLOGY_TESTS_READ),
  validateRequest({ body: searchRadiologyTestsSchema }),
  auditMiddleware("radiology.tests.search.request", "radiology_test"),
  (request, response, next) =>
    radiologyController.searchRadiologyTests(request, response).catch(next)
);

radiologyRouter.get(
  "/radiology/tests/:id",
  requirePermission(PERMISSIONS.RADIOLOGY_TESTS_READ),
  validateRequest({ params: radiologyEntityIdParamsSchema }),
  auditMiddleware("radiology.tests.detail.request", "radiology_test"),
  (request, response, next) => radiologyController.getRadiologyTest(request, response).catch(next)
);

radiologyRouter.post(
  "/radiology/tests",
  requirePermission(PERMISSIONS.RADIOLOGY_TESTS_CREATE),
  validateRequest({ body: createRadiologyTestSchema }),
  auditMiddleware("radiology.tests.create.request", "radiology_test"),
  (request, response, next) =>
    radiologyController.createRadiologyTest(request, response).catch(next)
);

radiologyRouter.put(
  "/radiology/tests/:id",
  requirePermission(PERMISSIONS.RADIOLOGY_TESTS_UPDATE),
  validateRequest({ params: radiologyEntityIdParamsSchema, body: updateRadiologyTestSchema }),
  auditMiddleware("radiology.tests.update.request", "radiology_test"),
  (request, response, next) =>
    radiologyController.updateRadiologyTest(request, response).catch(next)
);

radiologyRouter.post(
  "/radiology/orders/search",
  requirePermission(PERMISSIONS.RADIOLOGY_ORDERS_READ),
  validateRequest({ body: searchRadiologyOrdersSchema }),
  auditMiddleware("radiology.orders.search.request", "radiology_order"),
  (request, response, next) =>
    radiologyController.searchRadiologyOrders(request, response).catch(next)
);

radiologyRouter.get(
  "/radiology/orders/:id",
  requirePermission(PERMISSIONS.RADIOLOGY_ORDERS_READ),
  validateRequest({ params: radiologyOrderIdentifierParamsSchema }),
  auditMiddleware("radiology.orders.detail.request", "radiology_order"),
  (request, response, next) => radiologyController.getRadiologyOrder(request, response).catch(next)
);

radiologyRouter.post(
  "/radiology/orders",
  requirePermission(PERMISSIONS.RADIOLOGY_ORDERS_CREATE),
  validateRequest({ body: createRadiologyOrderSchema }),
  auditMiddleware("radiology.orders.create.request", "radiology_order"),
  (request, response, next) =>
    radiologyController.createRadiologyOrder(request, response).catch(next)
);

radiologyRouter.patch(
  "/radiology/orders/:id/status",
  requirePermission(PERMISSIONS.RADIOLOGY_ORDERS_UPDATE_STATUS),
  validateRequest({
    params: radiologyEntityIdParamsSchema,
    body: updateRadiologyOrderStatusSchema
  }),
  auditMiddleware("radiology.orders.status.request", "radiology_order"),
  (request, response, next) =>
    radiologyController.updateRadiologyOrderStatus(request, response).catch(next)
);

radiologyRouter.post(
  "/radiology/orders/:id/cancel",
  requirePermission(PERMISSIONS.RADIOLOGY_ORDERS_CANCEL),
  validateRequest({ params: radiologyEntityIdParamsSchema, body: cancelRadiologyOrderSchema }),
  auditMiddleware("radiology.orders.cancel.request", "radiology_order"),
  (request, response, next) =>
    radiologyController.cancelRadiologyOrder(request, response).catch(next)
);

radiologyRouter.get(
  "/radiology/order-items/:id",
  requirePermission(PERMISSIONS.RADIOLOGY_ORDERS_READ),
  validateRequest({ params: radiologyEntityIdParamsSchema }),
  auditMiddleware("radiology.order_items.detail.request", "radiology_order_item"),
  (request, response, next) =>
    radiologyController.getRadiologyOrderItem(request, response).catch(next)
);

radiologyRouter.post(
  "/radiology/order-items/:id/results",
  requirePermission(PERMISSIONS.RADIOLOGY_RESULTS_CREATE),
  validateRequest({ params: radiologyEntityIdParamsSchema, body: enterRadiologyResultSchema }),
  auditMiddleware("radiology.results.enter.request", "radiology_result"),
  (request, response, next) =>
    radiologyController.enterRadiologyResult(request, response).catch(next)
);

radiologyRouter.put(
  "/radiology/results/:id",
  requirePermission(PERMISSIONS.RADIOLOGY_RESULTS_UPDATE),
  validateRequest({ params: radiologyEntityIdParamsSchema, body: updateRadiologyResultSchema }),
  auditMiddleware("radiology.results.update.request", "radiology_result"),
  (request, response, next) =>
    radiologyController.updateRadiologyResult(request, response).catch(next)
);

radiologyRouter.post(
  "/radiology/results/:id/approve",
  requirePermission(PERMISSIONS.RADIOLOGY_RESULTS_APPROVE),
  validateRequest({ params: radiologyEntityIdParamsSchema, body: approveRadiologyResultSchema }),
  auditMiddleware("radiology.results.approve.request", "radiology_result"),
  (request, response, next) =>
    radiologyController.approveRadiologyResult(request, response).catch(next)
);

radiologyRouter.get(
  "/patients/:patientId/radiology-results",
  requirePermission(PERMISSIONS.RADIOLOGY_RESULTS_READ),
  validateRequest({
    params: patientRadiologyHistoryParamsSchema,
    query: patientRadiologyHistoryQuerySchema
  }),
  auditMiddleware("radiology.patient_history.request", "radiology_result"),
  (request, response, next) =>
    radiologyController.patientRadiologyHistory(request, response).catch(next)
);
