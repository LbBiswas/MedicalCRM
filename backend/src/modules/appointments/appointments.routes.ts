import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS } from "../rbac/rbac.constants";
import { appointmentsController } from "./appointments.controller";
import {
  appointmentCancelSchema,
  appointmentDateCountParamsSchema,
  appointmentIdParamsSchema,
  appointmentMonthStatusCountParamsSchema,
  appointmentNumberParamsSchema,
  appointmentRegisterSchema,
  appointmentSearchSchema,
  appointmentStatusCountParamsSchema,
  appointmentUpdateSchema
} from "./appointments.validators";

export const appointmentsRouter = Router();
appointmentsRouter.use(authMiddleware, tenantMiddleware);

appointmentsRouter.post(
  "/appointment/search",
  requirePermission(PERMISSIONS.APPOINTMENTS_READ),
  validateRequest({ body: appointmentSearchSchema }),
  auditMiddleware("appointments.search", "appointment"),
  (request, response, next) => {
    appointmentsController.search(request, response).catch(next);
  }
);

appointmentsRouter.get(
  "/appointment/number/:appointmentNumber",
  requirePermission(PERMISSIONS.APPOINTMENTS_READ),
  validateRequest({ params: appointmentNumberParamsSchema }),
  auditMiddleware("appointments.read_by_number.request", "appointment"),
  (request, response, next) => {
    appointmentsController.getByNumber(request, response).catch(next);
  }
);

appointmentsRouter.get(
  "/appointment/:id",
  requirePermission(PERMISSIONS.APPOINTMENTS_READ),
  validateRequest({ params: appointmentIdParamsSchema }),
  auditMiddleware("appointments.read.request", "appointment"),
  (request, response, next) => {
    appointmentsController.get(request, response).catch(next);
  }
);

appointmentsRouter.post(
  "/appointment/register",
  requirePermission(PERMISSIONS.APPOINTMENTS_CREATE),
  validateRequest({ body: appointmentRegisterSchema }),
  auditMiddleware("appointments.register.request", "appointment"),
  (request, response, next) => {
    appointmentsController.register(request, response).catch(next);
  }
);

appointmentsRouter.put(
  "/appointment/update/:id",
  requirePermission(PERMISSIONS.APPOINTMENTS_UPDATE),
  validateRequest({ params: appointmentIdParamsSchema, body: appointmentUpdateSchema }),
  auditMiddleware("appointments.update.request", "appointment"),
  (request, response, next) => {
    appointmentsController.update(request, response).catch(next);
  }
);

appointmentsRouter.patch(
  "/appointments/:id/cancel",
  requirePermission(PERMISSIONS.APPOINTMENTS_CANCEL),
  validateRequest({ params: appointmentIdParamsSchema, body: appointmentCancelSchema }),
  auditMiddleware("appointments.cancel.request", "appointment"),
  (request, response, next) => {
    appointmentsController.cancel(request, response).catch(next);
  }
);

appointmentsRouter.get(
  "/appointment/search/:hospitalId/:date/count",
  requirePermission(PERMISSIONS.APPOINTMENTS_READ),
  validateRequest({ params: appointmentDateCountParamsSchema }),
  auditMiddleware("appointments.count_by_date", "appointment"),
  (request, response, next) => {
    appointmentsController.countByDate(request, response).catch(next);
  }
);

appointmentsRouter.get(
  "/appointment/search/:hospitalId/:date/:status/count",
  requirePermission(PERMISSIONS.APPOINTMENTS_READ),
  validateRequest({ params: appointmentStatusCountParamsSchema }),
  auditMiddleware("appointments.count_by_status", "appointment"),
  (request, response, next) => {
    appointmentsController.countByDateAndStatus(request, response).catch(next);
  }
);

appointmentsRouter.get(
  "/appointment/search/:hospitalId/:year/:month/status/count",
  requirePermission(PERMISSIONS.APPOINTMENTS_READ),
  validateRequest({ params: appointmentMonthStatusCountParamsSchema }),
  auditMiddleware("appointments.month_status_count", "appointment"),
  (request, response, next) => {
    appointmentsController.statusCountsByMonth(request, response).catch(next);
  }
);
