import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DocumentActionService, SharedDocumentActionToolbar } from '..';
import type { DocumentActionPermissionGuard } from '../types';
import { documentService, type DocumentContext } from '../../document-framework';
import {
  BILLING_DOCUMENT_TEMPLATE_IDS,
  buildInvoiceDocumentContext,
  registerBillingDocumentTemplates,
} from '../../billing/documents';
import type { InvoiceResponseDto } from '../../billing/types';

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
  lines: [],
};

const context = buildInvoiceDocumentContext(invoice, 'PFA-000001', 'Rina Patient');

describe('shared document actions', () => {
  it('renders configured document actions through the shared toolbar', () => {
    render(
      <SharedDocumentActionToolbar
        descriptor={{
          templateId: BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE,
          title: 'Invoice',
          documentNumber: 'INV-2026-000001',
          context,
          permission: 'billing.invoice.read',
          visibility: {
            downloadPdf: false,
          },
        }}
      />
    );

    expect(screen.getByRole('button', { name: /preview invoice/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /print invoice/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /download pdf/i })).not.toBeInTheDocument();
  });

  it('delegates preview to the document framework and emits reusable audit payloads', () => {
    registerBillingDocumentTemplates();
    const audit = vi.fn();

    render(
      <SharedDocumentActionToolbar
        descriptor={{
          templateId: BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE,
          title: 'Invoice',
          documentNumber: 'INV-2026-000001',
          context,
          permission: 'billing.invoice.read',
          audit,
        }}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /preview invoice/i }));

    expect(screen.getAllByLabelText(/invoice preview/i).length).toBeGreaterThan(0);
    expect(audit).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'preview_opened',
        templateId: BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE,
        documentNumber: 'INV-2026-000001',
      })
    );
  });

  it('blocks actions when the permission guard denies access', () => {
    const guard: DocumentActionPermissionGuard = {
      canExecute: () => false,
    };
    const service = new DocumentActionService(guard);
    const onError = vi.fn();

    const document = service.preview({
      templateId: BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE,
      title: 'Invoice',
      documentNumber: 'INV-2026-000001',
      context: context as DocumentContext,
      permission: 'billing.invoice.read',
      onError,
    });

    expect(document).toBeUndefined();
    expect(onError).toHaveBeenCalledWith('You do not have permission to preview this document.');
  });

  it('delegates print and pdf through the document framework service', async () => {
    registerBillingDocumentTemplates();
    const printSpy = vi.spyOn(documentService, 'print').mockResolvedValue(undefined);
    const pdfSpy = vi.spyOn(documentService, 'renderPdf').mockResolvedValue(new Blob());
    const guard: DocumentActionPermissionGuard = {
      canExecute: () => true,
    };
    const service = new DocumentActionService(guard);

    await service.print({
      templateId: BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE,
      title: 'Invoice',
      documentNumber: 'INV-2026-000001',
      context,
      permission: 'billing.invoice.read',
    });
    await service.downloadPdf({
      templateId: BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE,
      title: 'Invoice',
      documentNumber: 'INV-2026-000001',
      context,
      permission: 'billing.invoice.read',
    });

    expect(printSpy).toHaveBeenCalledTimes(1);
    expect(pdfSpy).toHaveBeenCalledTimes(1);
    printSpy.mockRestore();
    pdfSpy.mockRestore();
  });
});
