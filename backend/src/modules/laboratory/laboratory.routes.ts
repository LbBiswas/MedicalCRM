import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { laboratoryController } from "./laboratory.controller";
import {
  cancelLabOrderSchema,
  createLabOrderSchema,
  createLabTestSchema,
  enterLabResultSchema,
  labEntityIdParamsSchema,
  labOrderNumberParamsSchema,
  patientLabHistoryParamsSchema,
  patientLabHistoryQuerySchema,
  searchLabOrdersSchema,
  searchLabTestsSchema,
  updateLabOrderItemStatusSchema,
  updateLabOrderStatusSchema,
  updateLabResultSchema,
  updateLabTestSchema,
  verifyLabResultSchema
} from "./laboratory.validators";
import {
  deactivateLaboratoryBillingMappingSchema,
  laboratoryBillingMappingParamsSchema,
  laboratoryBillingMappingResolutionQuerySchema,
  previewLaboratoryBillingMappingSchema,
  upsertLaboratoryBillingMappingSchema
} from "./laboratory-billing-mapping.validators";

const expectedVersionSchema = updateLabOrderStatusSchema.pick({ expectedVersion: true }).strict();

export const laboratoryRouter = Router();
laboratoryRouter.use(authMiddleware, tenantMiddleware);

laboratoryRouter.post(
  "/lab-tests/search",
  requirePermission(PERMISSIONS.LAB_TESTS_READ),
  validateRequest({ body: searchLabTestsSchema }),
  auditMiddleware("laboratory.lab_tests.search.request", "lab_test"),
  (request, response, next) => {
    laboratoryController.searchLabTests(request, response).catch(next);
  }
);

laboratoryRouter.get(
  "/lab-tests/code/:testCode/billing-mapping",
  requirePermission(PERMISSIONS.LAB_TESTS_BILLING_MAPPING_READ),
  validateRequest({
    params: laboratoryBillingMappingParamsSchema,
    query: laboratoryBillingMappingResolutionQuerySchema
  }),
  auditMiddleware("laboratory.billing_mapping.detail.request", "laboratory_billing_mapping"),
  (request, response, next) => {
    laboratoryController.getLabTestBillingMapping(request, response).catch(next);
  }
);

laboratoryRouter.post(
  "/lab-tests/code/:testCode/billing-mapping/preview",
  requirePermission(PERMISSIONS.LAB_TESTS_BILLING_MAPPING_READ),
  validateRequest({
    params: laboratoryBillingMappingParamsSchema,
    body: previewLaboratoryBillingMappingSchema
  }),
  auditMiddleware("laboratory.billing_mapping.preview.request", "laboratory_billing_mapping"),
  (request, response, next) => {
    laboratoryController.previewLabTestBillingMapping(request, response).catch(next);
  }
);

laboratoryRouter.put(
  "/lab-tests/code/:testCode/billing-mapping",
  requirePermission(PERMISSIONS.LAB_TESTS_BILLING_MAPPING_UPDATE),
  validateRequest({
    params: laboratoryBillingMappingParamsSchema,
    body: upsertLaboratoryBillingMappingSchema
  }),
  auditMiddleware("laboratory.billing_mapping.upsert.request", "laboratory_billing_mapping"),
  (request, response, next) => {
    laboratoryController.upsertLabTestBillingMapping(request, response).catch(next);
  }
);

laboratoryRouter.patch(
  "/lab-tests/code/:testCode/billing-mapping/deactivate",
  requirePermission(PERMISSIONS.LAB_TESTS_BILLING_MAPPING_DEACTIVATE),
  validateRequest({
    params: laboratoryBillingMappingParamsSchema,
    body: deactivateLaboratoryBillingMappingSchema
  }),
  auditMiddleware("laboratory.billing_mapping.deactivate.request", "laboratory_billing_mapping"),
  (request, response, next) => {
    laboratoryController.deactivateLabTestBillingMapping(request, response).catch(next);
  }
);

laboratoryRouter.get(
  "/lab-tests/code/:testCode",
  requirePermission(PERMISSIONS.LAB_TESTS_READ),
  validateRequest({ params: laboratoryBillingMappingParamsSchema }),
  auditMiddleware("laboratory.lab_tests.detail_by_code.request", "lab_test"),
  (request, response, next) => {
    laboratoryController.getLabTestByCode(request, response).catch(next);
  }
);

laboratoryRouter.get(
  "/lab-tests/:id",
  requirePermission(PERMISSIONS.LAB_TESTS_READ),
  validateRequest({ params: labEntityIdParamsSchema }),
  auditMiddleware("laboratory.lab_tests.detail.request", "lab_test"),
  (request, response, next) => {
    laboratoryController.getLabTest(request, response).catch(next);
  }
);

laboratoryRouter.post(
  "/lab-tests",
  requirePermission(PERMISSIONS.LAB_TESTS_CREATE),
  validateRequest({ body: createLabTestSchema }),
  auditMiddleware("laboratory.lab_tests.create.request", "lab_test"),
  (request, response, next) => {
    laboratoryController.createLabTest(request, response).catch(next);
  }
);

laboratoryRouter.put(
  "/lab-tests/:id",
  requirePermission(PERMISSIONS.LAB_TESTS_UPDATE),
  validateRequest({ params: labEntityIdParamsSchema, body: updateLabTestSchema }),
  auditMiddleware("laboratory.lab_tests.update.request", "lab_test"),
  (request, response, next) => {
    laboratoryController.updateLabTest(request, response).catch(next);
  }
);

laboratoryRouter.patch(
  "/lab-tests/:id/activate",
  requirePermission(PERMISSIONS.LAB_TESTS_UPDATE),
  validateRequest({ params: labEntityIdParamsSchema, body: expectedVersionSchema }),
  auditMiddleware("laboratory.lab_tests.activate.request", "lab_test"),
  (request, response, next) => {
    laboratoryController.activateLabTest(request, response).catch(next);
  }
);

laboratoryRouter.patch(
  "/lab-tests/:id/deactivate",
  requirePermission(PERMISSIONS.LAB_TESTS_UPDATE),
  validateRequest({ params: labEntityIdParamsSchema, body: expectedVersionSchema }),
  auditMiddleware("laboratory.lab_tests.deactivate.request", "lab_test"),
  (request, response, next) => {
    laboratoryController.deactivateLabTest(request, response).catch(next);
  }
);

laboratoryRouter.post(
  "/lab-orders/search",
  requirePermission(PERMISSIONS.LAB_ORDERS_READ),
  validateRequest({ body: searchLabOrdersSchema }),
  auditMiddleware("laboratory.lab_orders.search.request", "lab_order"),
  (request, response, next) => {
    laboratoryController.searchLabOrders(request, response).catch(next);
  }
);

laboratoryRouter.get(
  "/lab-orders/number/:orderNumber",
  requirePermission(PERMISSIONS.LAB_ORDERS_READ),
  validateRequest({ params: labOrderNumberParamsSchema }),
  auditMiddleware("laboratory.lab_orders.detail_by_number.request", "lab_order"),
  (request, response, next) => {
    laboratoryController.getLabOrderByNumber(request, response).catch(next);
  }
);

laboratoryRouter.get(
  "/lab-orders/:id",
  requirePermission(PERMISSIONS.LAB_ORDERS_READ),
  validateRequest({ params: labEntityIdParamsSchema }),
  auditMiddleware("laboratory.lab_orders.detail.request", "lab_order"),
  (request, response, next) => {
    laboratoryController.getLabOrder(request, response).catch(next);
  }
);

laboratoryRouter.post(
  "/lab-orders",
  requirePermission(PERMISSIONS.LAB_ORDERS_CREATE),
  validateRequest({ body: createLabOrderSchema }),
  auditMiddleware("laboratory.lab_orders.create.request", "lab_order"),
  (request, response, next) => {
    laboratoryController.createLabOrder(request, response).catch(next);
  }
);

laboratoryRouter.patch(
  "/lab-orders/:id/status",
  requirePermission(PERMISSIONS.LAB_ORDERS_UPDATE_STATUS),
  validateRequest({ params: labEntityIdParamsSchema, body: updateLabOrderStatusSchema }),
  auditMiddleware("laboratory.lab_orders.status.request", "lab_order"),
  (request, response, next) => {
    laboratoryController.updateLabOrderStatus(request, response).catch(next);
  }
);

laboratoryRouter.post(
  "/lab-orders/:id/cancel",
  requirePermission(PERMISSIONS.LAB_ORDERS_CANCEL),
  validateRequest({ params: labEntityIdParamsSchema, body: cancelLabOrderSchema }),
  auditMiddleware("laboratory.lab_orders.cancel.request", "lab_order"),
  (request, response, next) => {
    laboratoryController.cancelLabOrder(request, response).catch(next);
  }
);

laboratoryRouter.get(
  "/lab-order-items/:id",
  requirePermission(PERMISSIONS.LAB_ORDERS_READ),
  validateRequest({ params: labEntityIdParamsSchema }),
  auditMiddleware("laboratory.lab_order_items.detail.request", "lab_order_item"),
  (request, response, next) => {
    laboratoryController.getLabOrderItem(request, response).catch(next);
  }
);

laboratoryRouter.patch(
  "/lab-order-items/:id/status",
  requirePermission(PERMISSIONS.LAB_ORDERS_UPDATE_STATUS),
  validateRequest({ params: labEntityIdParamsSchema, body: updateLabOrderItemStatusSchema }),
  auditMiddleware("laboratory.lab_order_items.status.request", "lab_order_item"),
  (request, response, next) => {
    laboratoryController.updateLabOrderItemStatus(request, response).catch(next);
  }
);

laboratoryRouter.get(
  "/lab-results/:id",
  requirePermission(PERMISSIONS.LAB_RESULTS_READ),
  validateRequest({ params: labEntityIdParamsSchema }),
  auditMiddleware("laboratory.lab_results.detail.request", "lab_result"),
  (request, response, next) => {
    laboratoryController.getLabResult(request, response).catch(next);
  }
);

laboratoryRouter.post(
  "/lab-order-items/:id/results",
  requirePermission(PERMISSIONS.LAB_RESULTS_CREATE),
  validateRequest({ params: labEntityIdParamsSchema, body: enterLabResultSchema }),
  auditMiddleware("laboratory.lab_results.enter.request", "lab_result"),
  (request, response, next) => {
    laboratoryController.enterLabResult(request, response).catch(next);
  }
);

laboratoryRouter.put(
  "/lab-results/:id",
  requirePermission(PERMISSIONS.LAB_RESULTS_UPDATE),
  validateRequest({ params: labEntityIdParamsSchema, body: updateLabResultSchema }),
  auditMiddleware("laboratory.lab_results.update.request", "lab_result"),
  (request, response, next) => {
    laboratoryController.updateLabResult(request, response).catch(next);
  }
);

laboratoryRouter.post(
  "/lab-results/:id/verify",
  requirePermission(PERMISSIONS.LAB_RESULTS_VERIFY),
  validateRequest({ params: labEntityIdParamsSchema, body: verifyLabResultSchema }),
  auditMiddleware("laboratory.lab_results.verify.request", "lab_result"),
  (request, response, next) => {
    laboratoryController.verifyLabResult(request, response).catch(next);
  }
);

laboratoryRouter.get(
  "/patients/:patientId/lab-results",
  requirePermission(PERMISSIONS.LAB_RESULTS_READ),
  validateRequest({ params: patientLabHistoryParamsSchema, query: patientLabHistoryQuerySchema }),
  auditMiddleware("laboratory.patient_history.request", "lab_result"),
  (request, response, next) => {
    laboratoryController.patientLabHistory(request, response).catch(next);
  }
);
