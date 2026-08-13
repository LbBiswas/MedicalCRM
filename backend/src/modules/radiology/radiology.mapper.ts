import type { Prisma, RadiologyOrderItem, RadiologyResult, RadiologyTest } from "@prisma/client";
import type {
  PaginatedResponseDto,
  PatientRadiologyHistoryResponseDto,
  RadiologyOrderItemResponseDto,
  RadiologyOrderResponseDto,
  RadiologyResultResponseDto,
  RadiologyTestResponseDto
} from "./radiology.dto";
import type {
  PatientRadiologyHistoryRecord,
  RadiologyOrderWithItems
} from "./radiology.repository.interface";

const iso = (value: Date | null | undefined): string | null => (value ? value.toISOString() : null);
const decimal = (value: Prisma.Decimal | number): number => Number(value);

export function mapPaginated<TInput, TOutput>(
  result: {
    readonly content: readonly TInput[];
    readonly totalElements: number;
    readonly page: number;
    readonly size: number;
  },
  mapper: (item: TInput) => TOutput
): PaginatedResponseDto<TOutput> {
  return {
    content: result.content.map(mapper),
    page: result.page,
    size: result.size,
    totalElements: result.totalElements,
    totalPages: Math.ceil(result.totalElements / result.size)
  };
}

export function mapRadiologyTest(test: RadiologyTest): RadiologyTestResponseDto {
  return {
    id: test.id,
    testCode: test.testCode,
    name: test.name,
    categoryCode: test.categoryCode,
    modality: test.modality,
    bodyPart: test.bodyPart,
    description: test.description,
    price: decimal(test.price),
    durationMinutes: test.durationMinutes,
    preparation: test.preparation,
    departmentId: test.departmentId,
    active: test.active,
    createdAt: test.createdAt.toISOString(),
    updatedAt: test.updatedAt.toISOString(),
    version: test.version
  };
}

export function mapRadiologyOrderItem(
  item: RadiologyOrderItem & Record<string, unknown>
): RadiologyOrderItemResponseDto {
  return {
    id: item.id,
    radiologyOrderId: item.radiologyOrderId,
    radiologyTestId: item.radiologyTestId,
    radiologyServiceId: item.radiologyServiceId ?? null,
    lineNumber: item.lineNumber,
    status: item.status,
    priceSnapshot: decimal(item.priceSnapshot),
    testCodeSnapshot: item.testCodeSnapshot,
    testNameSnapshot: item.testNameSnapshot,
    categorySnapshot: item.categorySnapshot,
    serviceNumberSnapshot: item.serviceNumberSnapshot ?? null,
    serviceNameSnapshot: item.serviceNameSnapshot ?? null,
    serviceCategorySnapshot: item.serviceCategorySnapshot ?? null,
    clinicalDescriptionSnapshot: item.clinicalDescriptionSnapshot ?? null,
    preparationInstructionsSnapshot: item.preparationInstructionsSnapshot ?? null,
    estimatedDurationMinutesSnapshot: item.estimatedDurationMinutesSnapshot ?? null,
    modalitySnapshot: item.modalitySnapshot,
    bodyPartSnapshot: item.bodyPartSnapshot,
    imagingStartedAt: iso(item.imagingStartedAt),
    imagingCompletedAt: iso(item.imagingCompletedAt),
    resultPendingAt: iso(item.resultPendingAt),
    approvedAt: iso(item.approvedAt),
    cancellationReason: item.cancellationReason,
    cancelledAt: iso(item.cancelledAt),
    rejectionReason: item.rejectionReason,
    repeatReason: item.repeatReason,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    version: item.version
  };
}

export function mapRadiologyOrder(order: RadiologyOrderWithItems): RadiologyOrderResponseDto {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    patientId: order.patientId,
    doctorId: order.doctorId,
    departmentId: order.departmentId,
    appointmentId: order.appointmentId,
    encounterId: order.encounterId,
    pfaId: order.pfaId,
    status: order.status,
    sourceType: order.sourceType,
    sourceReference: order.sourceReference,
    priority: order.priority,
    orderDate: order.orderDate.toISOString(),
    scheduledAt: iso(order.scheduledAt),
    imagingStartedAt: iso(order.imagingStartedAt),
    imagingCompletedAt: iso(order.imagingCompletedAt),
    resultPendingAt: iso(order.resultPendingAt),
    approvedAt: iso(order.approvedAt),
    notes: order.notes,
    cancellationReason: order.cancellationReason,
    cancelledAt: iso(order.cancelledAt),
    rejectionReason: order.rejectionReason,
    repeatReason: order.repeatReason,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    version: order.version,
    patient: order.patient
      ? {
          id: order.patient.id,
          patientId: order.patient.patientId,
          firstName: order.patient.firstName,
          lastName: order.patient.lastName
        }
      : null,
    doctor: order.doctor
      ? {
          id: order.doctor.id,
          doctorCode: order.doctor.doctorCode,
          firstName: order.doctor.firstName,
          lastName: order.doctor.lastName
        }
      : null,
    items: order.items.map(mapRadiologyOrderItem)
  };
}

export function mapRadiologyResult(result: RadiologyResult): RadiologyResultResponseDto {
  return {
    id: result.id,
    radiologyOrderItemId: result.radiologyOrderItemId,
    resultText: result.resultText,
    resultJson: result.resultJson as Record<string, unknown> | null,
    findings: result.findings,
    impression: result.impression,
    recommendation: result.recommendation,
    enteredBy: result.enteredBy,
    approvedBy: result.approvedBy,
    approvedAt: iso(result.approvedAt),
    approvalNotes: result.approvalNotes,
    publishedAt: iso(result.publishedAt),
    createdAt: result.createdAt.toISOString(),
    updatedAt: result.updatedAt.toISOString(),
    version: result.version
  };
}

export function mapPatientRadiologyHistory(
  record: PatientRadiologyHistoryRecord
): PatientRadiologyHistoryResponseDto {
  return {
    resultId: record.id,
    radiologyOrderId: record.radiologyOrderItem.radiologyOrder.id,
    radiologyOrderItemId: record.radiologyOrderItemId,
    orderNumber: record.radiologyOrderItem.radiologyOrder.orderNumber,
    orderDate: record.radiologyOrderItem.radiologyOrder.orderDate.toISOString(),
    testName: record.radiologyOrderItem.testNameSnapshot,
    testCode: record.radiologyOrderItem.testCodeSnapshot,
    serviceNumber: record.radiologyOrderItem.serviceNumberSnapshot,
    serviceName: record.radiologyOrderItem.serviceNameSnapshot,
    serviceCategory: record.radiologyOrderItem.serviceCategorySnapshot,
    category: record.radiologyOrderItem.categorySnapshot,
    doctor: record.radiologyOrderItem.radiologyOrder.doctor
      ? {
          id: record.radiologyOrderItem.radiologyOrder.doctor.id,
          doctorCode: record.radiologyOrderItem.radiologyOrder.doctor.doctorCode,
          firstName: record.radiologyOrderItem.radiologyOrder.doctor.firstName,
          lastName: record.radiologyOrderItem.radiologyOrder.doctor.lastName
        }
      : null,
    approvedAt: record.approvedAt.toISOString(),
    publishedAt: record.publishedAt.toISOString(),
    resultText: record.resultText,
    findings: record.findings,
    impression: record.impression,
    recommendation: record.recommendation
  };
}
