import type {
  MedicalRecordListResponse,
  MedicalRecordResponse
} from "./medical-records.dto";

export interface MedicalRecordListItemResponse {
  readonly id: string;
  readonly hospitalId: string;
  readonly patientId: string;
  readonly doctorId: string;
  readonly appointmentId: string | null;
  readonly encounterId: string | null;
  readonly recordType: string;
  readonly status: string;
  readonly recordDate: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface MedicalRecordApiListResponse {
  readonly content: readonly MedicalRecordListItemResponse[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}

export class MedicalRecordResponseMapper {
  public toListResponse(input: MedicalRecordListResponse): MedicalRecordApiListResponse {
    return {
      content: input.content.map((record) => ({
        id: record.id,
        hospitalId: record.hospitalId,
        patientId: record.patientId,
        doctorId: record.doctorId,
        appointmentId: record.appointmentId,
        encounterId: record.encounterId,
        recordType: record.recordType,
        status: record.status,
        recordDate: record.recordDate,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt
      })),
      page: input.page,
      size: input.size,
      totalElements: input.totalElements,
      totalPages: input.totalPages
    };
  }

  public toDetailResponse(input: MedicalRecordResponse): MedicalRecordResponse {
    return input;
  }
}

export const medicalRecordResponseMapper = new MedicalRecordResponseMapper();
