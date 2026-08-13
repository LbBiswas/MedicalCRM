import type { DocumentContext } from '../../document-framework';
import type { InvoiceResponseDto, ReceiptResponseDto, RefundResponseDto } from '../types';
import {
  BILLING_DOCUMENT_TEMPLATE_IDS,
  type BillingDocumentTemplateId,
} from './billingDocumentTemplateIds';

export type BillingDocumentContextData = Record<string, unknown> & {
  readonly rows: readonly Record<string, string>[];
  readonly lines?: readonly Record<string, string>[];
};

const hospitalContext = {
  displayName: 'Hospital Management System',
  businessIdentifier: 'HMS',
};

function formatDocumentDate(value?: string | null): string {
  if (!value) {
    return 'N/A';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function buildInvoiceDocumentContext(
  invoice: InvoiceResponseDto,
  pfaNumber: string,
  patientName: string
): DocumentContext<BillingDocumentContextData> {
  return {
    hospital: hospitalContext,
    patient: {
      displayName: patientName,
      businessIdentifier: invoice.patient?.patientId,
      contact: invoice.patient?.phone ?? undefined,
    },
    metadata: {
      title: 'Invoice',
      documentNumber: invoice.invoiceNumber,
      businessIdentifiers: {
        invoiceNumber: invoice.invoiceNumber,
        pfaNumber,
        patientNumber: invoice.patient?.patientId ?? 'N/A',
      },
    },
    data: {
      rows: [
        { label: 'Invoice Number', value: invoice.invoiceNumber },
        { label: 'PFA Number', value: pfaNumber },
        { label: 'Patient Number', value: invoice.patient?.patientId ?? 'N/A' },
        { label: 'Patient', value: patientName },
        { label: 'Invoice Date', value: formatDocumentDate(invoice.invoiceDate) },
        { label: 'Status', value: invoice.status },
        { label: 'Gross Amount', value: String(invoice.grossAmount) },
        { label: 'Discount', value: String(invoice.discountAmount) },
        { label: 'Tax', value: String(invoice.taxAmount) },
        { label: 'Net Payable', value: String(invoice.netPayableAmount) },
        { label: 'Paid Amount', value: String(invoice.paidAmount) },
        { label: 'Outstanding Amount', value: String(invoice.outstandingAmount) },
      ],
      lines: invoice.lines.map((line) => ({
        line: String(line.lineNumber),
        quantity: String(line.quantity),
        lineAmount: String(line.lineAmount),
        discountAmount: String(line.discountAmount),
        taxAmount: String(line.taxAmount),
      })),
    },
  };
}

export function buildFinalBillDocumentContext(
  invoice: InvoiceResponseDto,
  pfaNumber: string,
  patientName: string
): DocumentContext<BillingDocumentContextData> {
  return {
    ...buildInvoiceDocumentContext(invoice, pfaNumber, patientName),
    metadata: {
      title: 'Final Bill',
      documentNumber: invoice.invoiceNumber,
      businessIdentifiers: {
        finalBillReference: invoice.invoiceNumber,
        pfaNumber,
        patientNumber: invoice.patient?.patientId ?? 'N/A',
      },
    },
    data: {
      rows: [
        { label: 'Final Bill Reference', value: invoice.invoiceNumber },
        { label: 'PFA Number', value: pfaNumber },
        { label: 'Patient Number', value: invoice.patient?.patientId ?? 'N/A' },
        { label: 'Patient', value: patientName },
        { label: 'Finalized At', value: formatDocumentDate(invoice.finalizedAt) },
        { label: 'Status', value: invoice.status },
        { label: 'Net Payable', value: String(invoice.netPayableAmount) },
        { label: 'Paid Amount', value: String(invoice.paidAmount) },
        { label: 'Outstanding Amount', value: String(invoice.outstandingAmount) },
      ],
    },
  };
}

export function buildPaymentReceiptDocumentContext(
  receipt: ReceiptResponseDto,
  pfaNumber: string,
  invoiceNumber: string
): DocumentContext<BillingDocumentContextData> {
  return {
    hospital: hospitalContext,
    metadata: {
      title: 'Payment Receipt',
      documentNumber: receipt.receiptNumber,
      businessIdentifiers: {
        receiptNumber: receipt.receiptNumber,
        paymentNumber: receipt.payment.paymentNumber,
        pfaNumber,
        invoiceNumber,
      },
    },
    data: {
      rows: [
        { label: 'Receipt Number', value: receipt.receiptNumber },
        { label: 'Payment Number', value: receipt.payment.paymentNumber },
        { label: 'PFA Number', value: pfaNumber },
        { label: 'Invoice Number', value: invoiceNumber },
        { label: 'Receipt Amount', value: String(receipt.receiptAmount) },
        { label: 'Payment Method', value: receipt.payment.paymentMethod },
        { label: 'Issued At', value: formatDocumentDate(receipt.issuedAt) },
        { label: 'Copy Type', value: receipt.isReissue ? 'Reissued copy' : 'Original' },
        { label: 'Status', value: receipt.status },
      ],
    },
  };
}

export function buildRefundReceiptDocumentContext(
  refund: RefundResponseDto,
  pfaNumber: string,
  invoiceNumber: string
): DocumentContext<BillingDocumentContextData> {
  return {
    hospital: hospitalContext,
    metadata: {
      title: 'Refund Receipt',
      documentNumber: refund.refundNumber,
      businessIdentifiers: {
        refundNumber: refund.refundNumber,
        paymentNumber: refund.payment.paymentNumber,
        pfaNumber,
        invoiceNumber,
      },
    },
    data: {
      rows: [
        { label: 'Refund Number', value: refund.refundNumber },
        { label: 'Payment Number', value: refund.payment.paymentNumber },
        { label: 'PFA Number', value: pfaNumber },
        { label: 'Invoice Number', value: invoiceNumber },
        { label: 'Refund Amount', value: String(refund.amount) },
        { label: 'Refund Method', value: refund.payment.paymentMethod },
        { label: 'Reason', value: refund.reason },
        { label: 'Completed At', value: formatDocumentDate(refund.completedAt) },
        { label: 'Status', value: refund.status },
      ],
    },
  };
}

export function documentTitleForTemplate(templateId: BillingDocumentTemplateId): string {
  if (templateId === BILLING_DOCUMENT_TEMPLATE_IDS.FINAL_BILL) return 'Final Bill';
  if (templateId === BILLING_DOCUMENT_TEMPLATE_IDS.PAYMENT_RECEIPT) return 'Payment Receipt';
  if (templateId === BILLING_DOCUMENT_TEMPLATE_IDS.REFUND_RECEIPT) return 'Refund Receipt';
  return 'Invoice';
}
