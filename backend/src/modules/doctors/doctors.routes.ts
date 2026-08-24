import { Router } from "express";
import {
  auditMiddleware,
  authMiddleware,
  requirePermission,
  requireRole,
  tenantMiddleware
} from "../../middleware";
import { validateRequest } from "../../shared/validators/validate-request";
import { PERMISSIONS, ROLE_CODES } from "../rbac/rbac.constants";
import { doctorsController } from "./doctors.controller";
import {
  doctorWorkspaceAppointmentParamsSchema,
  doctorWorkspaceAppointmentSearchSchema,
  doctorWorkspaceClinicalHistoryQuerySchema,
  doctorWorkspaceConsultationFinalizeBodySchema,
  doctorWorkspaceConsultationPrescriptionCreateBodySchema,
  doctorWorkspaceConsultationRecordParamsSchema,
  doctorWorkspaceConsultationStartBodySchema,
  doctorWorkspaceConsultationUpdateBodySchema,
  doctorWorkspacePatientParamsSchema,
  doctorWorkspacePatientSearchSchema
} from "./doctor-workspace.validators";
import {
  doctorIdParamsSchema,
  doctorProvisionWithAccountSchema,
  doctorSearchSchema,
  doctorStatsParamsSchema,
  doctorUpdateSchema,
  doctorWriteSchema
} from "./doctors.validators";

export const doctorsRouter = Router();
doctorsRouter.use(authMiddleware, tenantMiddleware);

doctorsRouter.get(
  "/doctor-workspace/me",
  requireRole(ROLE_CODES.DOCTOR),
  auditMiddleware("doctor_workspace.me", "doctor_profile"),
  (request, response, next) => {
    doctorsController.me(request, response).catch(next);
  }
);

doctorsRouter.post(
  "/doctor-workspace/appointments/search",
  requireRole(ROLE_CODES.DOCTOR),
  validateRequest({ body: doctorWorkspaceAppointmentSearchSchema }),
  auditMiddleware("doctor_workspace.appointments.search", "appointment"),
  (request, response, next) => {
    doctorsController.searchMyAppointments(request, response).catch(next);
  }
);

doctorsRouter.get(
  "/doctor-workspace/appointments/:appointmentNumber",
  requireRole(ROLE_CODES.DOCTOR),
  validateRequest({ params: doctorWorkspaceAppointmentParamsSchema }),
  auditMiddleware("doctor_workspace.appointment.read.request", "appointment"),
  (request, response, next) => {
    doctorsController.getMyAppointment(request, response).catch(next);
  }
);

doctorsRouter.post(
  "/doctor-workspace/patients/search",
  requireRole(ROLE_CODES.DOCTOR),
  validateRequest({ body: doctorWorkspacePatientSearchSchema }),
  auditMiddleware("doctor_workspace.patients.search", "patient"),
  (request, response, next) => {
    doctorsController.searchMyPatients(request, response).catch(next);
  }
);

doctorsRouter.get(
  "/doctor-workspace/patients/:patientNumber",
  requireRole(ROLE_CODES.DOCTOR),
  validateRequest({ params: doctorWorkspacePatientParamsSchema }),
  auditMiddleware("doctor_workspace.patient.read.request", "patient"),
  (request, response, next) => {
    doctorsController.getMyPatient(request, response).catch(next);
  }
);

doctorsRouter.post(
  "/doctor-workspace/appointments/:appointmentNumber/consultation/start",
  requireRole(ROLE_CODES.DOCTOR),
  validateRequest({
    params: doctorWorkspaceAppointmentParamsSchema,
    body: doctorWorkspaceConsultationStartBodySchema
  }),
  auditMiddleware("doctor_workspace.consultation.start.request", "medical_record"),
  (request, response, next) => {
    doctorsController.startConsultation(request, response).catch(next);
  }
);

doctorsRouter.get(
  "/doctor-workspace/consultations/:medicalRecordId",
  requireRole(ROLE_CODES.DOCTOR),
  validateRequest({ params: doctorWorkspaceConsultationRecordParamsSchema }),
  auditMiddleware("doctor_workspace.consultation.read.request", "medical_record"),
  (request, response, next) => {
    doctorsController.getConsultation(request, response).catch(next);
  }
);

doctorsRouter.patch(
  "/doctor-workspace/consultations/:medicalRecordId",
  requireRole(ROLE_CODES.DOCTOR),
  validateRequest({
    params: doctorWorkspaceConsultationRecordParamsSchema,
    body: doctorWorkspaceConsultationUpdateBodySchema
  }),
  auditMiddleware("doctor_workspace.consultation.save.request", "medical_record"),
  (request, response, next) => {
    doctorsController.saveConsultation(request, response).catch(next);
  }
);

doctorsRouter.post(
  "/doctor-workspace/consultations/:medicalRecordId/finalize",
  requireRole(ROLE_CODES.DOCTOR),
  validateRequest({
    params: doctorWorkspaceConsultationRecordParamsSchema,
    body: doctorWorkspaceConsultationFinalizeBodySchema
  }),
  auditMiddleware("doctor_workspace.consultation.finalize.request", "medical_record"),
  (request, response, next) => {
    doctorsController.finalizeConsultation(request, response).catch(next);
  }
);

doctorsRouter.post(
  "/doctor-workspace/consultations/:medicalRecordId/prescriptions",
  requireRole(ROLE_CODES.DOCTOR),
  validateRequest({
    params: doctorWorkspaceConsultationRecordParamsSchema,
    body: doctorWorkspaceConsultationPrescriptionCreateBodySchema
  }),
  auditMiddleware("doctor_workspace.prescription.create.request", "prescription"),
  (request, response, next) => {
    doctorsController.createConsultationPrescription(request, response).catch(next);
  }
);

doctorsRouter.get(
  "/doctor-workspace/patients/:patientNumber/clinical-history",
  requireRole(ROLE_CODES.DOCTOR),
  validateRequest({
    params: doctorWorkspacePatientParamsSchema,
    query: doctorWorkspaceClinicalHistoryQuerySchema
  }),
  auditMiddleware("doctor_workspace.clinical_history.read.request", "patient"),
  (request, response, next) => {
    doctorsController.getClinicalHistory(request, response).catch(next);
  }
);

doctorsRouter.post(
  "/doctor/search",
  requirePermission(PERMISSIONS.DOCTORS_READ),
  validateRequest({ body: doctorSearchSchema }),
  auditMiddleware("doctors.search", "doctor_profile"),
  (request, response, next) => {
    doctorsController.search(request, response).catch(next);
  }
);

doctorsRouter.get(
  "/doctor/stats/:hospitalId",
  requirePermission(PERMISSIONS.DOCTORS_READ),
  validateRequest({ params: doctorStatsParamsSchema }),
  auditMiddleware("doctors.stats", "doctor_profile"),
  (request, response, next) => {
    doctorsController.stats(request, response).catch(next);
  }
);

doctorsRouter.get(
  "/doctor/:id",
  requirePermission(PERMISSIONS.DOCTORS_READ),
  validateRequest({ params: doctorIdParamsSchema }),
  auditMiddleware("doctors.read", "doctor_profile"),
  (request, response, next) => {
    doctorsController.get(request, response).catch(next);
  }
);

doctorsRouter.post(
  "/doctor/register-with-account",
  requirePermission(PERMISSIONS.DOCTORS_CREATE),
  validateRequest({ body: doctorProvisionWithAccountSchema }),
  auditMiddleware("doctors.account.provision.request", "doctor_profile"),
  (request, response, next) => {
    doctorsController.provisionWithAccount(request, response).catch(next);
  }
);

doctorsRouter.post(
  "/doctor/register",
  requirePermission(PERMISSIONS.DOCTORS_CREATE),
  validateRequest({ body: doctorWriteSchema }),
  auditMiddleware("doctors.create.request", "doctor_profile"),
  (request, response, next) => {
    doctorsController.create(request, response).catch(next);
  }
);

doctorsRouter.put(
  "/doctor/update/:id",
  requirePermission(PERMISSIONS.DOCTORS_UPDATE),
  validateRequest({ params: doctorIdParamsSchema, body: doctorUpdateSchema }),
  auditMiddleware("doctors.update.request", "doctor_profile"),
  (request, response, next) => {
    doctorsController.update(request, response).catch(next);
  }
);

doctorsRouter.delete(
  "/doctor/:id",
  requirePermission(PERMISSIONS.DOCTORS_DELETE),
  validateRequest({ params: doctorIdParamsSchema }),
  auditMiddleware("doctors.delete.request", "doctor_profile"),
  (request, response, next) => {
    doctorsController.softDelete(request, response).catch(next);
  }
);
