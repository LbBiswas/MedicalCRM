import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { documentService } from '../../document-framework';
import { DocumentTemplateRegistry, validateTemplate } from '../../document-framework/registry';
import {
  PRESCRIPTION_DOCUMENT_TEMPLATE_IDS,
  PrescriptionDocumentActions,
  buildPrescriptionDocumentContext,
  prescriptionDocumentTemplate,
  registerPrescriptionDocumentTemplate,
} from '../prescriptions';
import type { PrescriptionDetailDto } from '../../../types/api';

vi.mock('../../../hooks/usePermission', () => ({
  usePermission: () => true,
}));

const prescription: PrescriptionDetailDto = {
  id: '11111111-1111-4111-8111-111111111111',
  prescriptionNumber: 'RX-2026-000001',
  patientId: '22222222-2222-4222-8222-222222222222',
  doctorId: '33333333-3333-4333-8333-333333333333',
  encounterId: null,
  medicalRecordId: null,
  status: 'ACTIVE',
  notes: 'Take after meals.',
  prescribedAt: '2026-07-29T09:00:00.000Z',
  createdAt: '2026-07-29T09:05:00.000Z',
  updatedAt: '2026-07-29T09:05:00.000Z',
  cancelledAt: null,
  cancellationReason: null,
  version: 1,
  items: [
    {
      id: '44444444-4444-4444-8444-444444444444',
      lineNumber: 1,
      medicineId: '55555555-5555-4555-8555-555555555555',
      medicineName: 'Paracetamol',
      dosage: '500 mg',
      frequency: 'Twice daily',
      duration: '3 days',
      quantity: 6,
      instructions: 'After food',
    },
  ],
};

describe('prescription document template', () => {
  it('registers an independent clinical prescription template', () => {
    const registry = new DocumentTemplateRegistry();
    registry.register(prescriptionDocumentTemplate);

    expect(prescriptionDocumentTemplate.metadata.templateId).toBe(
      PRESCRIPTION_DOCUMENT_TEMPLATE_IDS.PRESCRIPTION
    );
    expect(prescriptionDocumentTemplate.metadata.templateName).toBe('Clinical Prescription');
    expect(validateTemplate(prescriptionDocumentTemplate).valid).toBe(true);
    expect(registry.list('active')).toHaveLength(1);
  });

  it('renders clinical prescription data without exposing UUIDs', () => {
    registerPrescriptionDocumentTemplate();
    const renderedDocument = documentService.render(
      PRESCRIPTION_DOCUMENT_TEMPLATE_IDS.PRESCRIPTION,
      buildPrescriptionDocumentContext(prescription, {
        patientName: 'Rina Patient',
        patientNumber: 'PAT-000001',
        doctorName: 'Dr Asha Rao',
        doctorCode: 'DOC-000001',
      })
    );

    const { container } = render(<>{renderedDocument.node}</>);

    expect(screen.getAllByText('RX-2026-000001').length).toBeGreaterThan(0);
    expect(screen.getByText('Rina Patient')).toBeInTheDocument();
    expect(screen.getByText('Dr Asha Rao')).toBeInTheDocument();
    expect(screen.getByText('29 Jul 2026')).toBeInTheDocument();
    expect(screen.getByText('Paracetamol')).toBeInTheDocument();
    expect(container.querySelector('.document-summary-grid')).toBeInTheDocument();
    expect(container.querySelector('.document-table')).toBeInTheDocument();
    expect(screen.queryByText(prescription.id)).not.toBeInTheDocument();
    expect(screen.queryByText(prescription.patientId)).not.toBeInTheDocument();
    expect(screen.queryByText(prescription.doctorId)).not.toBeInTheDocument();
    expect(screen.queryByText(prescription.items[0].id)).not.toBeInTheDocument();
    expect(screen.queryByText(prescription.prescribedAt)).not.toBeInTheDocument();
  });

  it('uses the shared document toolbar and emits prescription audit events', () => {
    const auditHandler = vi.fn();
    window.addEventListener('prescription-document-audit', auditHandler);

    render(
      <PrescriptionDocumentActions
        context={buildPrescriptionDocumentContext(prescription, {
          patientName: 'Rina Patient',
          patientNumber: 'PAT-000001',
          doctorName: 'Dr Asha Rao',
          doctorCode: 'DOC-000001',
        })}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /preview prescription/i }));

    expect(auditHandler).toHaveBeenCalledWith(
      expect.objectContaining({
        detail: expect.objectContaining({
          event: 'preview_opened',
          templateId: PRESCRIPTION_DOCUMENT_TEMPLATE_IDS.PRESCRIPTION,
          documentNumber: 'RX-2026-000001',
        }),
      })
    );

    window.removeEventListener('prescription-document-audit', auditHandler);
  });
});
