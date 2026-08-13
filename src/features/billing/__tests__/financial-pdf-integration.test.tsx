import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import {
  BILLING_DOCUMENT_TEMPLATE_IDS,
  BillingDocumentActions,
  BillingFinancialPdfService,
  buildFinalBillDocumentContext,
  buildFinancialPdfFileName,
  buildInvoiceDocumentContext,
  buildPaymentReceiptDocumentContext,
  buildRefundReceiptDocumentContext,
  getBillingDocumentPdfCapabilities,
  registerBillingDocumentTemplates,
} from '../documents';
import type { InvoiceResponseDto, ReceiptResponseDto, RefundResponseDto } from '../types';
import type { PdfProviderAdapter } from '../../pdf-engine';

const onePixelPng =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=';

vi.mock('../../../hooks/usePermission', () => ({
  usePermission: () => true,
}));

vi.mock('html2canvas', () => ({
  default: vi.fn(async () => ({
    width: 800,
    height: 1000,
    toDataURL: () => onePixelPng,
  })),
}));

vi.mock('../../../components/shared', async () => {
  const actual = await vi.importActual<typeof import('../../../components/shared')>(
    '../../../components/shared'
  );
  return {
    ...actual,
    notifyInfo: vi.fn(),
  };
});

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
  finalizedAt: '2026-07-29T12:00:00.000Z',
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
  lines: [],
};

const receipt: ReceiptResponseDto = {
  id: '55555555-5555-4555-8555-555555555555',
  receiptNumber: 'RCT-2026-000001',
  paymentId: '66666666-6666-4666-8666-666666666666',
  invoiceId: '11111111-1111-4111-8111-111111111111',
  pfaId: '22222222-2222-4222-8222-222222222222',
  receiptAmount: 500,
  status: 'ISSUED',
  issuedAt: '2026-07-29T00:00:00.000Z',
  issuedBy: '77777777-7777-4777-8777-777777777777',
  isReissue: false,
  createdAt: '2026-07-29T00:00:00.000Z',
  payment: {
    id: '66666666-6666-4666-8666-666666666666',
    paymentNumber: 'PAY-2026-000001',
    pfaId: '22222222-2222-4222-8222-222222222222',
    invoiceId: '11111111-1111-4111-8111-111111111111',
    paymentMethod: 'CASH',
    amount: 500,
    paymentDate: '2026-07-29T00:00:00.000Z',
    status: 'COMPLETED',
  },
};

const refund: RefundResponseDto = {
  id: '88888888-8888-4888-8888-888888888888',
  refundNumber: 'RFD-2026-000001',
  paymentId: '66666666-6666-4666-8666-666666666666',
  invoiceId: '11111111-1111-4111-8111-111111111111',
  pfaId: '22222222-2222-4222-8222-222222222222',
  amount: 100,
  reason: 'Duplicate payment',
  status: 'COMPLETED',
  createdBy: '99999999-9999-4999-8999-999999999999',
  updatedBy: null,
  completedAt: '2026-07-29T00:00:00.000Z',
  createdAt: '2026-07-29T00:00:00.000Z',
  updatedAt: '2026-07-29T00:00:00.000Z',
  version: 1,
  payment: {
    id: '66666666-6666-4666-8666-666666666666',
    paymentNumber: 'PAY-2026-000001',
    pfaId: '22222222-2222-4222-8222-222222222222',
    invoiceId: '11111111-1111-4111-8111-111111111111',
    paymentMethod: 'CASH',
    amount: 500,
    availableAllocationAmount: 400,
    paymentDate: '2026-07-29T00:00:00.000Z',
    status: 'COMPLETED',
    version: 1,
  },
};

describe('financial document PDF integration', () => {
  it('registers PDF capabilities for all frozen financial document templates', () => {
    registerBillingDocumentTemplates();

    expect(getBillingDocumentPdfCapabilities(BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE)).toEqual([
      'watermark',
      'pageNumbers',
      'metadata',
    ]);
    expect(getBillingDocumentPdfCapabilities(BILLING_DOCUMENT_TEMPLATE_IDS.FINAL_BILL)).toEqual([
      'watermark',
      'pageNumbers',
      'metadata',
    ]);
    expect(
      getBillingDocumentPdfCapabilities(BILLING_DOCUMENT_TEMPLATE_IDS.PAYMENT_RECEIPT)
    ).toEqual(['watermark', 'pageNumbers', 'metadata']);
    expect(getBillingDocumentPdfCapabilities(BILLING_DOCUMENT_TEMPLATE_IDS.REFUND_RECEIPT)).toEqual(
      ['watermark', 'pageNumbers', 'metadata']
    );
  });

  it('generates invoice PDFs through the Enterprise PDF Engine from the shared rendered template', async () => {
    registerBillingDocumentTemplates();
    const provider: PdfProviderAdapter = {
      name: 'financial-test-provider',
      generate: vi.fn(async () => new Blob(['pdf'])),
    };
    const service = new BillingFinancialPdfService(provider);
    const context = buildInvoiceDocumentContext(invoice, 'PFA-000001', 'Rina Patient');

    const result = await service.generate({
      templateId: BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE,
      context,
    });

    expect(result.fileName).toBe('INV-2026-000001.pdf');
    expect(provider.generate).toHaveBeenCalledWith(
      expect.objectContaining({
        templateId: BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE,
        templateVersion: '1.0.0',
        documentType: 'Invoice',
        body: expect.any(Object),
      }),
      expect.objectContaining({
        metadata: expect.objectContaining({
          hospitalName: 'Hospital Management System',
          documentType: 'Invoice',
          hospitalBusinessId: 'HMS',
        }),
        watermark: expect.objectContaining({ kind: 'ORIGINAL' }),
        capabilities: ['watermark', 'pageNumbers', 'metadata'],
      })
    );
  });

  it('supports final bill, payment receipt, and refund receipt template sources without separate PDF layouts', async () => {
    registerBillingDocumentTemplates();
    const provider: PdfProviderAdapter = {
      name: 'financial-test-provider',
      generate: vi.fn(async () => new Blob(['pdf'])),
    };
    const service = new BillingFinancialPdfService(provider);

    await service.generate({
      templateId: BILLING_DOCUMENT_TEMPLATE_IDS.FINAL_BILL,
      context: buildFinalBillDocumentContext(invoice, 'PFA-000001', 'Rina Patient'),
    });
    await service.generate({
      templateId: BILLING_DOCUMENT_TEMPLATE_IDS.PAYMENT_RECEIPT,
      context: buildPaymentReceiptDocumentContext(receipt, 'PFA-000001', 'INV-2026-000001'),
    });
    await service.generate({
      templateId: BILLING_DOCUMENT_TEMPLATE_IDS.REFUND_RECEIPT,
      context: buildRefundReceiptDocumentContext(refund, 'PFA-000001', 'INV-2026-000001'),
    });

    expect(provider.generate).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        templateId: BILLING_DOCUMENT_TEMPLATE_IDS.FINAL_BILL,
        documentType: 'Final Bill',
      }),
      expect.any(Object)
    );
    expect(provider.generate).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        templateId: BILLING_DOCUMENT_TEMPLATE_IDS.PAYMENT_RECEIPT,
        documentType: 'Payment Receipt',
      }),
      expect.any(Object)
    );
    expect(provider.generate).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        templateId: BILLING_DOCUMENT_TEMPLATE_IDS.REFUND_RECEIPT,
        documentType: 'Refund Receipt',
      }),
      expect.any(Object)
    );
  });

  it('keeps the billing document action PDF permission aligned to the existing read permission', async () => {
    registerBillingDocumentTemplates();

    render(
      <BillingDocumentActions
        templateId={BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE}
        context={buildInvoiceDocumentContext(invoice, 'PFA-000001', 'Rina Patient')}
        permission="billing.invoice.read"
      />
    );

    expect(screen.getByRole('button', { name: /download pdf/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /download pdf/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /download pdf/i })).toBeInTheDocument();
    });
  });

  it('sanitizes generated PDF file names around business identifiers', () => {
    expect(buildFinancialPdfFileName('Payment Receipt', 'RCT-2026-000001')).toBe(
      'RCT-2026-000001.pdf'
    );
  });
});
