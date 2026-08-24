import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { doctorConsultationService } from "./doctor-consultation.service";
import { doctorIdentityService } from "./doctor-identity.service";
import { doctorWorkspaceService } from "./doctor-workspace.service";
import { doctorsService } from "./doctors.service";
import type {
  DoctorWorkspaceClinicalHistoryQueryInput,
  DoctorWorkspaceAppointmentSearchInput,
  DoctorWorkspaceConsultationFinalizeInput,
  DoctorWorkspaceConsultationPrescriptionCreateInput,
  DoctorWorkspaceConsultationStartInput,
  DoctorWorkspaceConsultationUpdateInput,
  DoctorWorkspacePatientSearchInput
} from "./doctor-workspace.validators";
import type {
  DoctorProvisionWithAccountInput,
  DoctorSearchInput,
  DoctorUpdateInput,
  DoctorWriteInput
} from "./doctors.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

export class DoctorsController {
  public async search(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctors loaded",
      await doctorsService.search(request.body as DoctorSearchInput)
    );
  }

  public async get(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctor loaded",
      await doctorsService.get(request.context.hospital?.id ?? "", param(request, "id"))
    );
  }

  public async create(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Doctor created",
      await doctorsService.create(request, request.body as DoctorWriteInput)
    );
  }

  public async provisionWithAccount(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Doctor account provisioned",
      await doctorsService.provisionWithAccount(
        request,
        request.body as DoctorProvisionWithAccountInput
      )
    );
  }

  public async me(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctor identity resolved",
      await doctorIdentityService.resolveFromRequest(request)
    );
  }

  public async searchMyAppointments(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctor appointments loaded",
      await doctorWorkspaceService.searchAppointments(
        request,
        request.body as DoctorWorkspaceAppointmentSearchInput
      )
    );
  }

  public async getMyAppointment(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctor appointment loaded",
      await doctorWorkspaceService.getAppointment(request, param(request, "appointmentNumber"))
    );
  }

  public async searchMyPatients(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctor patients loaded",
      await doctorWorkspaceService.searchPatients(
        request,
        request.body as DoctorWorkspacePatientSearchInput
      )
    );
  }

  public async getMyPatient(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctor patient loaded",
      await doctorWorkspaceService.getPatient(request, param(request, "patientNumber"))
    );
  }

  public async startConsultation(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Consultation started",
      await doctorConsultationService.start(
        request,
        param(request, "appointmentNumber"),
        request.body as DoctorWorkspaceConsultationStartInput
      )
    );
  }

  public async getConsultation(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Consultation loaded",
      await doctorConsultationService.get(request, param(request, "medicalRecordId"))
    );
  }

  public async saveConsultation(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Consultation saved",
      await doctorConsultationService.save(
        request,
        param(request, "medicalRecordId"),
        request.body as DoctorWorkspaceConsultationUpdateInput
      )
    );
  }

  public async finalizeConsultation(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Consultation finalized",
      await doctorConsultationService.finalize(
        request,
        param(request, "medicalRecordId"),
        request.body as DoctorWorkspaceConsultationFinalizeInput
      )
    );
  }

  public async createConsultationPrescription(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Consultation prescription created",
      await doctorConsultationService.createPrescription(
        request,
        param(request, "medicalRecordId"),
        request.body as DoctorWorkspaceConsultationPrescriptionCreateInput
      )
    );
  }

  public async getClinicalHistory(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctor clinical history loaded",
      await doctorConsultationService.clinicalHistory(
        request,
        param(request, "patientNumber"),
        request.query as unknown as DoctorWorkspaceClinicalHistoryQueryInput
      )
    );
  }

  public async update(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctor updated",
      await doctorsService.update(request, param(request, "id"), request.body as DoctorUpdateInput)
    );
  }

  public async softDelete(request: Request, response: Response): Promise<void> {
    await doctorsService.softDelete(request, param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Doctor deleted", {});
  }

  public async stats(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Doctor stats loaded",
      await doctorsService.stats(param(request, "hospitalId"))
    );
  }
}

export const doctorsController = new DoctorsController();
