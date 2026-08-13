import type {
  Prisma,
  RadiologyOrder,
  RadiologyOrderItem,
  RadiologyResult,
  RadiologyTest
} from "@prisma/client";
import type {
  PatientRadiologyHistoryFilters,
  RadiologyOrderSearchFilters,
  RadiologyTestCategory,
  RadiologyTestSearchFilters
} from "./radiology.types";

export type RadiologyOrderWithItems = RadiologyOrder & {
  readonly items: readonly RadiologyOrderItem[];
  readonly patient?: {
    readonly id: string;
    readonly patientId: string;
    readonly firstName: string;
    readonly lastName: string;
  };
  readonly doctor?: {
    readonly id: string;
    readonly doctorCode: string | null;
    readonly firstName: string;
    readonly lastName: string;
  } | null;
};

export type RadiologyOrderItemWithOrder = RadiologyOrderItem & {
  readonly radiologyOrder: {
    readonly id: string;
    readonly hospitalId: string;
    readonly patientId: string;
    readonly departmentId: string | null;
    readonly orderNumber: string;
    readonly status: string;
    readonly version: number;
    readonly deletedAt: Date | null;
  };
};

export type RadiologyResultWithOrderItem = RadiologyResult & {
  readonly radiologyOrderItem: {
    readonly id: string;
    readonly status: string;
    readonly version: number;
    readonly radiologyOrder: {
      readonly id: string;
      readonly hospitalId: string;
      readonly status: string;
      readonly version: number;
      readonly deletedAt: Date | null;
    };
  };
};

export interface PatientRadiologyHistoryRecord {
  readonly id: string;
  readonly radiologyOrderItemId: string;
  readonly resultText: string | null;
  readonly findings: string | null;
  readonly impression: string | null;
  readonly recommendation: string | null;
  readonly approvedAt: Date;
  readonly publishedAt: Date;
  readonly radiologyOrderItem: {
    readonly id: string;
    readonly testCodeSnapshot: string;
    readonly testNameSnapshot: string;
    readonly serviceNumberSnapshot: string | null;
    readonly serviceNameSnapshot: string | null;
    readonly serviceCategorySnapshot: string | null;
    readonly categorySnapshot: RadiologyTestCategory;
    readonly radiologyOrder: {
      readonly id: string;
      readonly orderNumber: string;
      readonly orderDate: Date;
      readonly doctor: {
        readonly id: string;
        readonly doctorCode: string | null;
        readonly firstName: string;
        readonly lastName: string;
      } | null;
    };
  };
}

export interface RadiologyServiceOrderRecord {
  readonly id: string;
  readonly hospitalId: string;
  readonly serviceNumber: string;
  readonly serviceName: string;
  readonly clinicalDescription: string | null;
  readonly preparationInstructions: string | null;
  readonly estimatedDurationMinutes: number | null;
  readonly requiresContrast: boolean;
  readonly requiresFasting: boolean;
  readonly requiresConsent: boolean;
  readonly defaultPriority: string;
  readonly defaultNotes: string | null;
  readonly active: boolean;
  readonly status: string;
  readonly category: {
    readonly categoryNumber: string;
    readonly businessCode: string;
    readonly name: string;
  } | null;
}

export interface RadiologyRepository {
  createRadiologyTest(data: Prisma.RadiologyTestCreateInput): Promise<RadiologyTest>;
  updateRadiologyTest(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.RadiologyTestUpdateInput
  ): Promise<RadiologyTest>;
  findRadiologyTestById(hospitalId: string, id: string): Promise<RadiologyTest | null>;
  findRadiologyTestByCode(hospitalId: string, testCode: string): Promise<RadiologyTest | null>;
  findRadiologyTestsByIds(
    hospitalId: string,
    ids: readonly string[]
  ): Promise<readonly RadiologyTest[]>;
  searchRadiologyTests(
    input: RadiologyTestSearchFilters
  ): Promise<{ readonly content: readonly RadiologyTest[]; readonly totalElements: number }>;
  findRadiologyServicesByIds(
    hospitalId: string,
    ids: readonly string[]
  ): Promise<readonly RadiologyServiceOrderRecord[]>;

  createRadiologyOrder(data: Prisma.RadiologyOrderCreateInput): Promise<RadiologyOrderWithItems>;
  createRadiologyOrderFromServices(data: {
    readonly hospitalId: string;
    readonly patientId: string;
    readonly doctorId?: string;
    readonly departmentId?: string;
    readonly appointmentId?: string;
    readonly encounterId?: string;
    readonly pfaId?: string;
    readonly createdBy: string;
    readonly orderNumber: string;
    readonly status: string;
    readonly sourceType?: string;
    readonly sourceReference?: string;
    readonly priority: string;
    readonly scheduledAt?: Date;
    readonly notes?: string;
    readonly items: readonly {
      readonly radiologyServiceId: string;
      readonly lineNumber: number;
      readonly serviceNumberSnapshot: string;
      readonly serviceNameSnapshot: string;
      readonly serviceCategorySnapshot: string;
      readonly clinicalDescriptionSnapshot: string | null;
      readonly preparationInstructionsSnapshot: string | null;
      readonly estimatedDurationMinutesSnapshot: number | null;
      readonly priceSnapshot: number;
    }[];
  }): Promise<RadiologyOrderWithItems>;
  updateRadiologyOrder(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.RadiologyOrderUpdateInput
  ): Promise<RadiologyOrderWithItems>;
  findRadiologyOrderById(hospitalId: string, id: string): Promise<RadiologyOrderWithItems | null>;
  findRadiologyOrderByNumber(
    hospitalId: string,
    orderNumber: string
  ): Promise<RadiologyOrderWithItems | null>;
  searchRadiologyOrders(
    input: RadiologyOrderSearchFilters
  ): Promise<{
    readonly content: readonly RadiologyOrderWithItems[];
    readonly totalElements: number;
  }>;

  findRadiologyOrderItemById(
    hospitalId: string,
    id: string
  ): Promise<RadiologyOrderItemWithOrder | null>;
  updateRadiologyOrderItem(
    id: string,
    expectedVersion: number,
    data: Prisma.RadiologyOrderItemUpdateInput
  ): Promise<RadiologyOrderItem>;
  updateRadiologyOrderItemsForOrder(
    radiologyOrderId: string,
    currentStatus: string,
    data: Prisma.RadiologyOrderItemUncheckedUpdateManyInput
  ): Promise<Prisma.BatchPayload>;
  findPatientChargeBySourceReference(
    hospitalId: string,
    sourceReference: string
  ): Promise<{
    readonly id: string;
    readonly chargeNumber: string;
    readonly sourceReference: string | null;
  } | null>;
  findRadiologyBillingConfiguration(
    hospitalId: string,
    asOf: Date
  ): Promise<{ readonly configurationValue: Prisma.JsonValue } | null>;
  findApprovedBillingServiceVersionAt(
    hospitalId: string,
    serviceVersionId: string,
    asOf: Date
  ): Promise<{ readonly id: string } | null>;

  createRadiologyResult(data: Prisma.RadiologyResultCreateInput): Promise<RadiologyResult>;
  updateRadiologyResult(
    id: string,
    expectedVersion: number,
    data: Prisma.RadiologyResultUpdateInput
  ): Promise<RadiologyResult>;
  findRadiologyResultById(
    hospitalId: string,
    id: string
  ): Promise<RadiologyResultWithOrderItem | null>;
  findRadiologyResultByOrderItemId(
    hospitalId: string,
    radiologyOrderItemId: string
  ): Promise<RadiologyResult | null>;
  searchPatientRadiologyHistory(
    input: PatientRadiologyHistoryFilters
  ): Promise<{
    readonly content: readonly PatientRadiologyHistoryRecord[];
    readonly totalElements: number;
  }>;
}
