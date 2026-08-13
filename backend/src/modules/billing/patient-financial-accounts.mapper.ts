import type { PatientFinancialAccountWithPatient } from "./patient-financial-accounts.repository.interface";
import type { PatientFinancialAccountResponseDto } from "./patient-financial-accounts.dto";
import { PFA_STATUS } from "./patient-financial-accounts.constants";

function isoDate(value: Date): string {
  return value.toISOString();
}

function optionalIsoDate(value: Date | null): string | null {
  return value ? isoDate(value) : null;
}

function toMoney(value: unknown): number {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function sumMoney(values: readonly unknown[]): number {
  return roundMoney(values.reduce<number>((sum, value) => sum + toMoney(value), 0));
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function mapPatientFinancialAccount(
  record: PatientFinancialAccountWithPatient
): PatientFinancialAccountResponseDto {
  const payments = record.payments ?? [];
  const completedPayments = payments.filter((payment) => payment.status === "COMPLETED");
  const processedRefunds = payments.flatMap((payment) =>
    payment.refunds.filter((refund) => refund.status === "PROCESSED")
  );
  const appliedAllocations = payments.flatMap((payment) =>
    payment.allocations.filter((allocation) => allocation.status === "APPLIED")
  );
  const latestPayment = payments[0];

  return {
    id: record.id,
    pfaNumber: record.pfaNumber,
    patientId: record.patientId,
    status: record.status,
    currentBalance: Number(record.currentBalance),
    outstandingAmount: Number(record.outstandingAmount),
    advanceBalance: Number(record.advanceBalance),
    openedAt: isoDate(record.openedAt),
    closedAt: optionalIsoDate(record.closedAt),
    createdAt: isoDate(record.createdAt),
    updatedAt: isoDate(record.updatedAt),
    version: record.version,
    patient: record.patient
      ? {
          id: record.patient.id,
          patientId: record.patient.patientId,
          firstName: record.patient.firstName,
          lastName: record.patient.lastName,
          phone: record.patient.phone,
          dateOfBirth: optionalIsoDate(record.patient.dateOfBirth),
          genderCode: record.patient.genderCode,
          status: record.patient.status
        }
      : null,
    visitContext: {
      visitNumber: null,
      visitType: null,
      admissionNumber: null,
      admissionDate: null,
      doctorBusinessId: null,
      doctorNameSnapshot: null,
      departmentBusinessId: null,
      departmentNameSnapshot: null,
      roomNumber: null,
      bedNumber: null,
      emergency: null,
      admissionStatus: record.status,
      dischargeStatus: record.closedAt ? "DISCHARGED_OR_CLOSED" : null
    },
    financialContext: {
      outstandingAmount: Number(record.outstandingAmount),
      advanceBalance: Number(record.advanceBalance),
      paidAmount: sumMoney(completedPayments.map((payment) => payment.amount)),
      refundAmount: sumMoney(processedRefunds.map((refund) => refund.amount)),
      allocationAmount: sumMoney(appliedAllocations.map((allocation) => allocation.amount)),
      adjustmentAmount: null,
      settlementStatus: latestPayment?.settlementStatus ?? null,
      lastPaymentDate: latestPayment ? isoDate(latestPayment.paymentDate) : null,
      lastPaymentReference: latestPayment?.paymentNumber ?? null,
      financialHold: record.status === PFA_STATUS.ON_HOLD,
      collectionStatus: record.status
    },
    insuranceContext: {
      insuranceProvider: null,
      policyNumber: null,
      insuranceStatus: null,
      preAuthorizationStatus: null,
      coverageType: null,
      approvalStatus: null,
      claimStatus: null
    },
    corporateContext: {
      corporateName: null,
      corporateCode: null,
      corporateAgreement: null,
      corporateApprovalStatus: null,
      corporateBillingStatus: null
    }
  };
}
