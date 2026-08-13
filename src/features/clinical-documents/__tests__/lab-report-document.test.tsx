import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DocumentTemplateRegistry, validateTemplate } from '../../document-framework/registry';
import { documentService } from '../../document-framework';
import {
  LAB_REPORT_DOCUMENT_TEMPLATE_IDS,
  LabReportDocumentActions,
  buildLabReportDocumentContext,
  labReportDocumentTemplate,
  registerLabReportDocumentTemplate,
} from '../lab-reports';
import type { LabOrderResponseDto } from '../../../features/laboratory/types';

vi.mock('../../../hooks/usePermission', () => ({
  usePermission: () => true,
}));

const labOrder: LabOrderResponseDto = {
  id: '11111111-1111-4111-8111-111111111111',
  orderNumber: 'LAB-2026-000001',
  patientId: '22222222-2222-4222-8222-222222222222',
  doctorId: '33333333-3333-4333-8333-333333333333',
  encounterId: null,
  status: 'COMPLETED',
  sourceType: null,
  sourceReference: null,
  priority: 'ROUTINE',
  orderDate: '2026-07-29T08:00:00.000Z',
  scheduledAt: null,
  sampleCollectedAt: '2026-07-29T08:20:00.000Z',
  sampleReceivedAt: '2026-07-29T08:40:00.000Z',
  testingStartedAt: '2026-07-29T09:00:00.000Z',
  completedAt: '2026-07-29T10:00:00.000Z',
  publishedAt: '2026-07-29T10:30:00.000Z',
  notes: 'Clinical correlation advised.',
  cancellationReason: null,
  cancelledAt: null,
  createdAt: '2026-07-29T08:00:00.000Z',
  updatedAt: '2026-07-29T10:30:00.000Z',
  version: 1,
  patient: {
    id: '44444444-4444-4444-8444-444444444444',
    patientId: 'PAT-000001',
    firstName: 'Rina',
    lastName: 'Patient',
  },
  doctor: {
    id: '55555555-5555-4555-8555-555555555555',
    doctorCode: 'DOC-000001',
    firstName: 'Asha',
    lastName: 'Rao',
  },
  items: [
    {
      id: '66666666-6666-4666-8666-666666666666',
      labOrderId: '11111111-1111-4111-8111-111111111111',
      labTestId: '77777777-7777-4777-8777-777777777777',
      lineNumber: 1,
      status: 'COMPLETED',
      priceSnapshot: 250,
      testCodeSnapshot: 'CBC',
      testNameSnapshot: 'Complete Blood Count',
      categorySnapshot: 'BLOOD',
      sampleRequired: true,
      sampleCollectedAt: '2026-07-29T08:20:00.000Z',
      sampleCollectedById: null,
      sampleReceivedAt: '2026-07-29T08:40:00.000Z',
      sampleReceivedById: null,
      testingStartedAt: '2026-07-29T09:00:00.000Z',
      completedAt: '2026-07-29T10:00:00.000Z',
      cancelledAt: null,
      cancellationReason: null,
      createdAt: '2026-07-29T08:00:00.000Z',
      updatedAt: '2026-07-29T10:00:00.000Z',
      version: 1,
    },
  ],
};

describe('lab report document template', () => {
  it('registers an independent clinical lab report template', () => {
    const registry = new DocumentTemplateRegistry();
    registry.register(labReportDocumentTemplate);

    expect(labReportDocumentTemplate.metadata.templateId).toBe(
      LAB_REPORT_DOCUMENT_TEMPLATE_IDS.LAB_REPORT
    );
    expect(labReportDocumentTemplate.metadata.templateName).toBe('Clinical Lab Report');
    expect(validateTemplate(labReportDocumentTemplate).valid).toBe(true);
    expect(registry.list('active')).toHaveLength(1);
  });

  it('renders lab report data through the reusable clinical result table without UUIDs', () => {
    registerLabReportDocumentTemplate();
    const renderedDocument = documentService.render(
      LAB_REPORT_DOCUMENT_TEMPLATE_IDS.LAB_REPORT,
      buildLabReportDocumentContext(labOrder)
    );

    const { container } = render(<>{renderedDocument.node}</>);

    expect(screen.getAllByText('LAB-2026-000001').length).toBeGreaterThan(0);
    expect(screen.getByText('Rina Patient')).toBeInTheDocument();
    expect(screen.getByText('Asha Rao')).toBeInTheDocument();
    expect(screen.getAllByText('29 Jul 2026').length).toBeGreaterThan(0);
    expect(screen.getByText('Complete Blood Count')).toBeInTheDocument();
    expect(screen.getAllByText('COMPLETED').length).toBeGreaterThan(0);
    expect(container.querySelector('.document-summary-grid')).toBeInTheDocument();
    expect(container.querySelector('.document-table')).toBeInTheDocument();
    expect(screen.queryByText(labOrder.id)).not.toBeInTheDocument();
    expect(screen.queryByText(labOrder.patientId)).not.toBeInTheDocument();
    expect(screen.queryByText(labOrder.doctorId ?? '')).not.toBeInTheDocument();
    expect(screen.queryByText(labOrder.items[0].id)).not.toBeInTheDocument();
    expect(screen.queryByText(labOrder.publishedAt ?? '')).not.toBeInTheDocument();
  });

  it('uses the shared document toolbar and emits lab report audit events', () => {
    const auditHandler = vi.fn();
    window.addEventListener('lab-report-document-audit', auditHandler);

    render(<LabReportDocumentActions context={buildLabReportDocumentContext(labOrder)} />);

    fireEvent.click(screen.getByRole('button', { name: /preview lab report/i }));

    expect(auditHandler).toHaveBeenCalledWith(
      expect.objectContaining({
        detail: expect.objectContaining({
          event: 'preview_opened',
          templateId: LAB_REPORT_DOCUMENT_TEMPLATE_IDS.LAB_REPORT,
          documentNumber: 'LAB-2026-000001',
        }),
      })
    );

    window.removeEventListener('lab-report-document-audit', auditHandler);
  });
});
