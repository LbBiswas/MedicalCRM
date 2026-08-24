import type { Request } from "express";
import { AuthorizationError, NotFoundError } from "../../shared/errors/app-error";
import { doctorIdentityService, type DoctorIdentityService } from "./doctor-identity.service";
import { DoctorWorkspaceRepository } from "./doctor-workspace.repository";

export interface DoctorPatientAuthorizationContext {
  readonly userId: string;
  readonly hospitalId: string;
  readonly doctorId: string;
  readonly patientId: string;
  readonly patientNumber: string;
  readonly relationshipSource: "appointment" | "encounter" | "medical_record" | "prescription";
  readonly relationshipStatus: string;
}

export class DoctorPatientAuthorizationService {
  public constructor(
    private readonly repository = new DoctorWorkspaceRepository(),
    private readonly identityService: Pick<DoctorIdentityService, "resolveFromRequest"> =
      doctorIdentityService
  ) {}

  public async authorizePatientByNumber(
    request: Request,
    patientNumber: string
  ): Promise<DoctorPatientAuthorizationContext> {
    const identity = await this.identityService.resolveFromRequest(request);
    const patient = await this.repository.findPatientByNumber({
      hospitalId: identity.hospitalId,
      patientNumber
    });
    if (!patient) {
      throw new NotFoundError("Patient not found");
    }

    const relationship = await this.repository.hasCurrentAppointmentRelationship({
      hospitalId: identity.hospitalId,
      doctorId: identity.doctor.id,
      patientId: patient.id
    });
    if (relationship) {
      return {
        userId: identity.userId,
        hospitalId: identity.hospitalId,
        doctorId: identity.doctor.id,
        patientId: patient.id,
        patientNumber: patient.patientId,
        relationshipSource: "appointment",
        relationshipStatus: relationship.status
      };
    }

    const historicalRelationship = await this.repository.hasHistoricalClinicalRelationship({
      hospitalId: identity.hospitalId,
      doctorId: identity.doctor.id,
      patientId: patient.id
    });
    if (!historicalRelationship) {
      throw new AuthorizationError("Doctor is not authorized for this patient");
    }

    return {
      userId: identity.userId,
      hospitalId: identity.hospitalId,
      doctorId: identity.doctor.id,
      patientId: patient.id,
      patientNumber: patient.patientId,
      relationshipSource: historicalRelationship.source,
      relationshipStatus: historicalRelationship.status
    };
  }
}

export const doctorPatientAuthorizationService = new DoctorPatientAuthorizationService();
