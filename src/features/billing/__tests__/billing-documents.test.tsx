import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { documentService } from '../../document-framework';
import { DocumentTemplateRegistry, validateTemplate } from '../../document-framework/registry';
import {
  BillingDocumentActions,
  BILLING_DOCUMENT_TEMPLATE_IDS,
  billingDocumentTemplates,
  buildInvoiceDocumentContext,
  buildPaymentReceiptDocumentContext,
  buildRefundReceiptDocumentContext,
  registerBillingDocumentTemplates,
} from '../documents';
import type { InvoiceResponseDto, ReceiptResponseDto, RefundResponseDto } from '../types';

vi.mock('../../../hooks/usePermission', () => ({
  usePermission: () => true,
}));

const invoice: InvoiceResponseDto = {
  id: '11111111-1111-4111-8111-111111111111',
  invoiceNumber: 'INV-2026-000001',
  pfaId: '22222222-2222-4222-8222-222222222222',
  patientId: '33333333-3333-4333-8333-333333333333',
  status: 'PAID',
  invoiceDate: '2026-07-29T00:00:00.000Z',
  grossAmount: 1000,
  discountAmount: 0,
  taxAmount: 0,
  netPayableAmount: 1000,
  paidAmount: 500,
  outstandingAmount: 500,
  finalizedBy: null,
  finalizedAt: null,
  cancellationReason: null,
  cancelledBy: null,
  cancelledAt: null,
  createdAt: '2026-07-29T00:00:00.000Z',
  updatedAt: '2026-07-29T00:00:00.000Z',
  version: 1,
  patient: {
    id: '44444444-4444-4444-8444-444444444444',
    patientId: 'PAT-000001',
    firstName: 'Rina',
    lastName: 'Patient',
    phone: '9999999999',
  },
  lines: [
    {
      id: '55555555-5555-4555-8555-555555555555',
      chargeId: '66666666-6666-4666-8666-666666666666',
      lineNumber: 1,
      serviceSnapshot: {},
      quantity: 1,
      lineAmount: 1000,
      discountAmount: 0,
      taxAmount: 0,
      createdAt: '2026-07-29T00:00:00.000Z',
      updatedAt: '2026-07-29T00:00:00.000Z',
    },
  ],
};

const receipt: ReceiptResponseDto = {
  id: '77777777-7777-4777-8777-777777777777',
  paymentId: '88888888-8888-4888-8888-888888888888',
  invoiceId: invoice.id,
  pfaId: invoice.pfaId,
  receiptNumber: 'RCT-2026-000001',
  status: 'ISSUED',
  receiptAmount: 500,
  issuedBy: 'authorized-user',
  issuedAt: '2026-07-29T00:00:00.000Z',
  isReissue: false,
  createdAt: '2026-07-29T00:00:00.000Z',
  payment: {
    id: '88888888-8888-4888-8888-888888888888',
    pfaId: invoice.pfaId,
    invoiceId: invoice.id,
    paymentNumber: 'PAY-2026-000001',
    status: 'COMPLETED',
    paymentMethod: 'CASH',
    amount: 500,
    paymentDate: '2026-07-29T00:00:00.000Z',
  },
};

const refund: RefundResponseDto = {
  id: '99999999-9999-4999-8999-999999999999',
  paymentId: receipt.paymentId,
  invoiceId: invoice.id,
  pfaId: invoice.pfaId,
  refundNumber: 'RFD-2026-000001',
  status: 'COMPLETED',
  amount: 100,
  reason: 'Approved billing correction',
  completedAt: '2026-07-29T00:00:00.000Z',
  createdBy: 'authorized-user',
  updatedBy: null,
  createdAt: '2026-07-29T00:00:00.000Z',
  updatedAt: '2026-07-29T00:00:00.000Z',
  version: 1,
  payment: {
    id: receipt.paymentId,
    pfaId: invoice.pfaId,
    invoiceId: invoice.id,
    paymentNumber: 'PAY-2026-000001',
    status: 'COMPLETED',
    paymentMethod: 'CASH',
    amount: 500,
    availableAllocationAmount: 0,
    paymentDate: '2026-07-29T00:00:00.000Z',
    version: 1,
  },
};

describe('billing document templates', () => {
  it('keeps invoice, final bill, payment receipt and refund receipt as independent templates', () => {
    expect(billingDocumentTemplates.map((template) => template.metadata.templateId)).toEqual([
      BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE,
      BILLING_DOCUMENT_TEMPLATE_IDS.FINAL_BILL,
      BILLING_DOCUMENT_TEMPLATE_IDS.PAYMENT_RECEIPT,
      BILLING_DOCUMENT_TEMPLATE_IDS.REFUND_RECEIPT,
    ]);
    expect(
      new Set(billingDocumentTemplates.map((template) => template.metadata.templateName)).size
    ).toBe(4);
    expect(billingDocumentTemplates.every((template) => validateTemplate(template).valid)).toBe(
      true
    );
  });

  it('registers every billing template with the document registry', () => {
    const registry = new DocumentTemplateRegistry();

    for (const template of billingDocumentTemplates) {
      registry.register(template);
    }

    expect(registry.list('active')).toHaveLength(4);
  });

  it('renders billing templates using business identifiers only', () => {
    const registry = new DocumentTemplateRegistry();
    for (const template of billingDocumentTemplates) {
      registry.register(template);
    }
    registerBillingDocumentTemplates();

    const invoiceDocument = documentService.render(
      BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE,
      buildInvoiceDocumentContext(invoice, 'PFA-000001', 'Rina Patient')
    );
    const receiptDocument = documentService.render(
      BILLING_DOCUMENT_TEMPLATE_IDS.PAYMENT_RECEIPT,
      buildPaymentReceiptDocumentContext(receipt, 'PFA-000001', 'INV-2026-000001')
    );
    const refundDocument = documentService.render(
      BILLING_DOCUMENT_TEMPLATE_IDS.REFUND_RECEIPT,
      buildRefundReceiptDocumentContext(refund, 'PFA-000001', 'INV-2026-000001')
    );

    render(
      <>
        {invoiceDocument.node}
        {receiptDocument.node}
        {refundDocument.node}
      </>
    );

    expect(screen.getAllByText('INV-2026-000001').length).toBeGreaterThan(0);
    expect(screen.getAllByText('RCT-2026-000001').length).toBeGreaterThan(0);
    expect(screen.getAllByText('RFD-2026-000001').length).toBeGreaterThan(0);
    expect(screen.queryByText(invoice.id)).not.toBeInTheDocument();
    expect(screen.queryByText(receipt.id)).not.toBeInTheDocument();
    expect(screen.queryByText(refund.id)).not.toBeInTheDocument();
  });

  it('emits audit event when preview is opened', () => {
    const auditHandler = vi.fn();
    window.addEventListener('billing-document-audit', auditHandler);

    render(
      <BillingDocumentActions
        templateId={BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE}
        context={buildInvoiceDocumentContext(invoice, 'PFA-000001', 'Rina Patient')}
        permission="billing.invoice.read"
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /preview invoice/i }));

    expect(auditHandler).toHaveBeenCalledTimes(1);
    window.removeEventListener('billing-document-audit', auditHandler);
  });
});
