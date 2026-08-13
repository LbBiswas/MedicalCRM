import type { LabOrder, LabOrderItem, LabResult, LabTest, Prisma } from "@prisma/client";
import type { LabTestCategory } from "./laboratory.types";
import type {
  LabOrderSearchFilters,
  LabTestSearchFilters,
  PatientLabHistoryFilters
} from "./laboratory.types";

export type LabOrderWithItems = LabOrder & {
  readonly items: readonly LabOrderItem[];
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

export type LabOrderItemWithOrder = LabOrderItem & {
  readonly labOrder: {
    readonly id: string;
    readonly hospitalId: string;
    readonly patientId: string;
    readonly orderNumber: string;
    readonly status: string;
    readonly deletedAt: Date | null;
  };
  readonly labTest: {
    readonly id: string;
    readonly testCode: string;
    readonly departmentId: string | null;
  };
};

export type LabResultWithOrderItem = LabResult & {
  readonly labOrderItem: {
    readonly id: string;
    readonly status: string;
    readonly labOrder: {
      readonly id: string;
      readonly hospitalId: string;
      readonly status: string;
      readonly deletedAt: Date | null;
    };
  };
};

export interface PatientLabHistoryRecord {
  readonly id: string;
  readonly labOrderItemId: string;
  readonly resultText: string | null;
  readonly resultJson: Prisma.JsonValue | null;
  readonly abnormalFlag: boolean;
  readonly referenceRange: string | null;
  readonly unit: string | null;
  readonly interpretation: string | null;
  readonly verifiedAt: Date;
  readonly publishedAt: Date;
  readonly labOrderItem: {
    readonly id: string;
    readonly testCodeSnapshot: string;
    readonly testNameSnapshot: string;
    readonly categorySnapshot: LabTestCategory;
    readonly labOrder: {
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

export interface LaboratoryRepository {
  createLabTest(data: Prisma.LabTestCreateInput): Promise<LabTest>;
  updateLabTest(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.LabTestUpdateInput
  ): Promise<LabTest>;
  findLabTestById(hospitalId: string, id: string): Promise<LabTest | null>;
  findLabTestByCode(hospitalId: string, testCode: string): Promise<LabTest | null>;
  findLabTestsByIds(hospitalId: string, ids: readonly string[]): Promise<readonly LabTest[]>;
  searchLabTests(input: LabTestSearchFilters): Promise<{
    readonly content: readonly LabTest[];
    readonly totalElements: number;
  }>;

  createLabOrder(data: Prisma.LabOrderCreateInput): Promise<LabOrderWithItems>;
  updateLabOrder(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.LabOrderUpdateInput
  ): Promise<LabOrderWithItems>;
  findLabOrderById(hospitalId: string, id: string): Promise<LabOrderWithItems | null>;
  findLabOrderByNumber(hospitalId: string, orderNumber: string): Promise<LabOrderWithItems | null>;
  searchLabOrders(input: LabOrderSearchFilters): Promise<{
    readonly content: readonly LabOrderWithItems[];
    readonly totalElements: number;
  }>;

  findLabOrderItemById(hospitalId: string, id: string): Promise<LabOrderItemWithOrder | null>;
  updateLabOrderItem(
    id: string,
    expectedVersion: number,
    data: Prisma.LabOrderItemUpdateInput
  ): Promise<LabOrderItem>;
  findPatientChargeBySourceReference(
    hospitalId: string,
    sourceReference: string
  ): Promise<{
    readonly id: string;
    readonly chargeNumber: string;
    readonly sourceReference: string | null;
  } | null>;
  findActiveBillingConfigurations(
    hospitalId: string,
    configurationCodes: readonly string[]
  ): Promise<
    readonly {
      readonly configurationValue: Prisma.JsonValue;
    }[]
  >;
  findApprovedBillingServiceVersion(
    hospitalId: string,
    serviceVersionId: string
  ): Promise<{ readonly id: string } | null>;

  createLabResult(data: Prisma.LabResultCreateInput): Promise<LabResult>;
  updateLabResult(
    id: string,
    expectedVersion: number,
    data: Prisma.LabResultUpdateInput
  ): Promise<LabResult>;
  findLabResultById(hospitalId: string, id: string): Promise<LabResultWithOrderItem | null>;
  findLabResultByOrderItemId(hospitalId: string, labOrderItemId: string): Promise<LabResult | null>;
  searchPatientLabHistory(input: PatientLabHistoryFilters): Promise<{
    readonly content: readonly PatientLabHistoryRecord[];
    readonly totalElements: number;
  }>;
}
