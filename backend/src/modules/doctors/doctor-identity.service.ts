import type { Request } from "express";
import { AuthenticationError, AuthorizationError, ConflictError } from "../../shared/errors/app-error";
import { mapDoctor } from "./doctors.mapper";
import { DoctorsRepository } from "./doctors.repository";

export interface ResolvedDoctorIdentity {
  readonly userId: string;
  readonly hospitalId: string;
  readonly hospitalCode?: string;
  readonly doctor: ReturnType<typeof mapDoctor>;
}

export class DoctorIdentityService {
  public constructor(private readonly doctorsRepository = new DoctorsRepository()) {}

  public async resolveFromRequest(request: Request): Promise<ResolvedDoctorIdentity> {
    const userId = request.context.user?.id;
    const hospitalId = request.context.hospital?.id;
    if (!userId) {
      throw new AuthenticationError();
    }
    if (!hospitalId) {
      throw new AuthorizationError("Hospital context is required");
    }

    const profiles = await this.doctorsRepository.findActiveProfilesByUserAndHospital({
      userId,
      hospitalId
    });

    const profile = profiles[0];
    if (!profile) {
      throw new AuthorizationError("Authenticated user is not an active doctor in this hospital");
    }
    if (profiles.length > 1) {
      throw new ConflictError("Ambiguous doctor identity for authenticated user");
    }

    return {
      userId,
      hospitalId,
      hospitalCode: request.context.hospital?.code,
      doctor: mapDoctor(profile)
    };
  }
}

export const doctorIdentityService = new DoctorIdentityService();
