import type { LabOrderItem, LabResult, LabTest } from "@prisma/client";
import type {
  LabOrderItemResponseDto,
  LabOrderResponseDto,
  LabResultResponseDto,
  PatientLabHistoryResponseDto,
  LabTestResponseDto,
  PaginatedResponseDto
} from "./laboratory.dto";
import type { LabOrderWithItems, PatientLabHistoryRecord } from "./laboratory.repository.interface";

function isoDate(value: Date): string {
  return value.toISOString();
}

function optionalIsoDate(value: Date | null): string | null {
  return value ? isoDate(value) : null;
}

function jsonObject(value: LabResult["resultJson"]): Record<string, unknown> | null {
  if (!value || Array.isArray(value) || typeof value !== "object") return null;
  return value;
}

export function mapLabTest(record: LabTest): LabTestResponseDto {
  return {
    id: record.id,
    testCode: record.testCode,
    name: record.name,
    categoryCode: record.categoryCode,
    description: record.description,
    price: Number(record.price),
    durationMinutes: record.durationMinutes,
    preparation: record.preparation,
    departmentId: record.departmentId,
    active: record.active,
    createdAt: isoDate(record.createdAt),
    updatedAt: isoDate(record.updatedAt),
    version: record.version
  };
}

export function mapLabOrderItem(record: LabOrderItem): LabOrderItemResponseDto {
  return {
    id: record.id,
    labOrderId: record.labOrderId,
    labTestId: record.labTestId,
    lineNumber: record.lineNumber,
    status: record.status,
    priceSnapshot: Number(record.priceSnapshot),
    testCodeSnapshot: record.testCodeSnapshot,
    testNameSnapshot: record.testNameSnapshot,
    categorySnapshot: record.categorySnapshot,
    sampleRequired: record.sampleRequired,
    sampleCollectedAt: optionalIsoDate(record.sampleCollectedAt),
    sampleCollectedById: record.sampleCollectedById,
    sampleReceivedAt: optionalIsoDate(record.sampleReceivedAt),
    sampleReceivedById: record.sampleReceivedById,
    testingStartedAt: optionalIsoDate(record.testingStartedAt),
    completedAt: optionalIsoDate(record.completedAt),
    cancelledAt: optionalIsoDate(record.cancelledAt),
    cancellationReason: record.cancellationReason,
    createdAt: isoDate(record.createdAt),
    updatedAt: isoDate(record.updatedAt),
    version: record.version
  };
}

export function mapLabOrder(record: LabOrderWithItems): LabOrderResponseDto {
  return {
    id: record.id,
    orderNumber: record.orderNumber,
    patientId: record.patientId,
    doctorId: record.doctorId,
    encounterId: record.encounterId,
    status: record.status,
    sourceType: record.sourceType,
    sourceReference: record.sourceReference,
    priority: record.priority,
    orderDate: isoDate(record.orderDate),
    scheduledAt: optionalIsoDate(record.scheduledAt),
    sampleCollectedAt: optionalIsoDate(record.sampleCollectedAt),
    sampleReceivedAt: optionalIsoDate(record.sampleReceivedAt),
    testingStartedAt: optionalIsoDate(record.testingStartedAt),
    completedAt: optionalIsoDate(record.completedAt),
    publishedAt: optionalIsoDate(record.publishedAt),
    notes: record.notes,
    cancellationReason: record.cancellationReason,
    cancelledAt: optionalIsoDate(record.cancelledAt),
    createdAt: isoDate(record.createdAt),
    updatedAt: isoDate(record.updatedAt),
    version: record.version,
    patient: record.patient
      ? {
          id: record.patient.id,
          patientId: record.patient.patientId,
          firstName: record.patient.firstName,
          lastName: record.patient.lastName
        }
      : null,
    doctor: record.doctor
      ? {
          id: record.doctor.id,
          doctorCode: record.doctor.doctorCode,
          firstName: record.doctor.firstName,
          lastName: record.doctor.lastName
        }
      : null,
    items: record.items.map(mapLabOrderItem)
  };
}

export function mapLabResult(record: LabResult): LabResultResponseDto {
  return {
    id: record.id,
    labOrderItemId: record.labOrderItemId,
    resultText: record.resultText,
    resultJson: jsonObject(record.resultJson),
    abnormalFlag: record.abnormalFlag,
    referenceRange: record.referenceRange,
    unit: record.unit,
    interpretation: record.interpretation,
    enteredBy: record.enteredBy,
    verifiedBy: record.verifiedBy,
    verifiedAt: optionalIsoDate(record.verifiedAt),
    verificationNotes: record.verificationNotes,
    publishedAt: optionalIsoDate(record.publishedAt),
    createdAt: isoDate(record.createdAt),
    updatedAt: isoDate(record.updatedAt),
    version: record.version
  };
}

export function mapPatientLabHistory(
  record: PatientLabHistoryRecord
): PatientLabHistoryResponseDto {
  return {
    resultId: record.id,
    labOrderId: record.labOrderItem.labOrder.id,
    labOrderItemId: record.labOrderItemId,
    orderNumber: record.labOrderItem.labOrder.orderNumber,
    orderDate: isoDate(record.labOrderItem.labOrder.orderDate),
    testName: record.labOrderItem.testNameSnapshot,
    testCode: record.labOrderItem.testCodeSnapshot,
    category: record.labOrderItem.categorySnapshot,
    doctor: record.labOrderItem.labOrder.doctor
      ? {
          id: record.labOrderItem.labOrder.doctor.id,
          doctorCode: record.labOrderItem.labOrder.doctor.doctorCode,
          firstName: record.labOrderItem.labOrder.doctor.firstName,
          lastName: record.labOrderItem.labOrder.doctor.lastName
        }
      : null,
    verifiedAt: isoDate(record.verifiedAt),
    publishedAt: isoDate(record.publishedAt),
    resultText: record.resultText,
    resultJson: jsonObject(record.resultJson),
    unit: record.unit,
    referenceRange: record.referenceRange,
    interpretation: record.interpretation,
    abnormalFlag: record.abnormalFlag
  };
}

export function mapPaginated<TRecord, TDto>(
  input: {
    readonly content: readonly TRecord[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
  },
  mapper: (record: TRecord) => TDto
): PaginatedResponseDto<TDto> {
  return {
    content: input.content.map(mapper),
    page: input.page,
    size: input.size,
    totalElements: input.totalElements,
    totalPages: Math.ceil(input.totalElements / input.size)
  };
}
