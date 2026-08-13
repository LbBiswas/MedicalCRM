import type {
  LabOrderItemResponseDto,
  LabOrderResponseDto,
  LabResultResponseDto,
  LabTestResponseDto,
  PaginatedResponseDto,
  PatientLabHistoryResponseDto
} from "./laboratory.dto";

export type PublicLabTestResponse = Omit<LabTestResponseDto, never>;

export interface PublicLabOrderListItemResponse {
  readonly id: string;
  readonly orderNumber: string;
  readonly patientId: string;
  readonly doctorId: string | null;
  readonly encounterId: string | null;
  readonly status: string;
  readonly priority: string;
  readonly orderDate: string;
  readonly scheduledAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
  readonly patient: LabOrderResponseDto["patient"];
  readonly doctor: LabOrderResponseDto["doctor"];
}

export type PublicLabOrderDetailResponse = LabOrderResponseDto;
export type PublicLabOrderItemResponse = LabOrderItemResponseDto;
export type PublicLabResultResponse = LabResultResponseDto;
export type PublicPatientLabHistoryResponse = PatientLabHistoryResponseDto;

export interface PublicPaginatedResponse<TItem> {
  readonly content: readonly TItem[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}

export class LaboratoryResponseMapper {
  public toLabTestResponse(input: LabTestResponseDto): PublicLabTestResponse {
    return input;
  }

  public toLabTestListResponse(
    input: PaginatedResponseDto<LabTestResponseDto>
  ): PublicPaginatedResponse<PublicLabTestResponse> {
    return {
      ...input,
      content: input.content.map((item) => this.toLabTestResponse(item))
    };
  }

  public toLabOrderDetailResponse(input: LabOrderResponseDto): PublicLabOrderDetailResponse {
    return input;
  }

  public toLabOrderListResponse(
    input: PaginatedResponseDto<LabOrderResponseDto>
  ): PublicPaginatedResponse<PublicLabOrderListItemResponse> {
    return {
      ...input,
      content: input.content.map((item) => this.toLabOrderListItemResponse(item))
    };
  }

  public toLabOrderItemResponse(input: LabOrderItemResponseDto): PublicLabOrderItemResponse {
    return input;
  }

  public toLabResultResponse(input: LabResultResponseDto): PublicLabResultResponse {
    return input;
  }

  public toPatientLabHistoryResponse(
    input: PaginatedResponseDto<PatientLabHistoryResponseDto>
  ): PublicPaginatedResponse<PublicPatientLabHistoryResponse> {
    return input;
  }

  private toLabOrderListItemResponse(input: LabOrderResponseDto): PublicLabOrderListItemResponse {
    return {
      id: input.id,
      orderNumber: input.orderNumber,
      patientId: input.patientId,
      doctorId: input.doctorId,
      encounterId: input.encounterId,
      status: input.status,
      priority: input.priority,
      orderDate: input.orderDate,
      scheduledAt: input.scheduledAt,
      createdAt: input.createdAt,
      updatedAt: input.updatedAt,
      version: input.version,
      patient: input.patient,
      doctor: input.doctor
    };
  }
}

export const laboratoryResponseMapper = new LaboratoryResponseMapper();
