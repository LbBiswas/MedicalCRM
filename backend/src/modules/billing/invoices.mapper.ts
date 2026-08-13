import type { InvoiceWithDetails } from "./invoices.repository.interface";
import type { InvoiceResponseDto } from "./invoices.dto";

const isoDate = (value: Date): string => value.toISOString();
const optionalIsoDate = (value: Date | null): string | null => (value ? value.toISOString() : null);

export function mapInvoice(record: InvoiceWithDetails): InvoiceResponseDto {
  return {
    id: record.id,
    invoiceNumber: record.invoiceNumber,
    pfaId: record.pfaId,
    patientId: record.patientId,
    status: record.status,
    invoiceDate: isoDate(record.invoiceDate),
    grossAmount: Number(record.grossAmount),
    discountAmount: Number(record.discountAmount),
    taxAmount: Number(record.taxAmount),
    netPayableAmount: Number(record.netPayableAmount),
    paidAmount: Number(record.paidAmount),
    outstandingAmount: Number(record.outstandingAmount),
    finalizedBy: record.finalizedBy,
    finalizedAt: optionalIsoDate(record.finalizedAt),
    cancellationReason: record.cancellationReason,
    cancelledBy: record.cancelledBy,
    cancelledAt: optionalIsoDate(record.cancelledAt),
    createdAt: isoDate(record.createdAt),
    updatedAt: isoDate(record.updatedAt),
    version: record.version,
    patient: {
      id: record.patient.id,
      patientId: record.patient.patientId,
      firstName: record.patient.firstName,
      lastName: record.patient.lastName,
      phone: record.patient.phone
    },
    lines: record.lines.map((line) => ({
      id: line.id,
      chargeId: line.chargeId,
      lineNumber: line.lineNumber,
      serviceSnapshot: line.serviceSnapshot,
      quantity: Number(line.quantity),
      lineAmount: Number(line.lineAmount),
      discountAmount: Number(line.discountAmount),
      taxAmount: Number(line.taxAmount),
      createdAt: isoDate(line.createdAt),
      updatedAt: isoDate(line.updatedAt)
    }))
  };
}
