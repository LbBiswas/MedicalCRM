import {
  DocumentDataTable,
  DocumentFooter,
  DocumentHeader,
  DocumentPage,
  DocumentSection,
  InformationBlock,
  PageNumber,
  QrPlaceholder,
  SignatureBlock,
  type DocumentTemplate,
} from '../../document-framework';
import type { PrescriptionDocumentContextData } from './prescriptionDocumentContexts';
import { PRESCRIPTION_DOCUMENT_TEMPLATE_IDS } from './prescriptionDocumentTemplateIds';
import { ClinicalRows } from './PrescriptionDocumentTemplateParts';

const now = '2026-07-29T00:00:00.000Z';

function prescriptionData(data: Record<string, unknown>): PrescriptionDocumentContextData {
  return data as PrescriptionDocumentContextData;
}

export const prescriptionDocumentTemplate: DocumentTemplate = {
  metadata: {
    templateId: PRESCRIPTION_DOCUMENT_TEMPLATE_IDS.PRESCRIPTION,
    templateName: 'Clinical Prescription',
    version: '1.0.0',
    supportedDataModel: 'PrescriptionDetailDto',
    status: 'active',
    createdAt: now,
    updatedAt: now,
  },
  layout: {
    paperSize: 'A4',
    orientation: 'portrait',
    requiredFields: ['prescriptionRows', 'patientRows', 'doctorRows', 'visitRows', 'medicines'],
    businessIdentifierFields: ['prescriptionRows', 'patientRows', 'doctorRows'],
    supportedFields: [
      'prescriptionRows',
      'patientRows',
      'doctorRows',
      'visitRows',
      'medicines',
      'advice',
    ],
  },
  render: (context) => {
    const data = prescriptionData(context.data);

    return (
      <DocumentPage>
        <DocumentHeader
          hospital={context.hospital}
          title="Prescription"
          documentNumber={context.metadata.documentNumber}
        />

        <DocumentSection title="Doctor Information">
          <InformationBlock>
            <ClinicalRows rows={data.doctorRows} />
          </InformationBlock>
        </DocumentSection>

        <DocumentSection title="Patient Information">
          <InformationBlock>
            <ClinicalRows rows={data.patientRows} />
          </InformationBlock>
        </DocumentSection>

        <DocumentSection title="Visit Information">
          <InformationBlock>
            <ClinicalRows rows={data.visitRows} />
          </InformationBlock>
        </DocumentSection>

        <DocumentSection title="Prescription Medicines">
          <DocumentDataTable
            rows={data.medicines}
            getRowKey={(row, index) => `${row.line}-${row.medicine}-${index}`}
            columns={[
              { id: 'line', header: 'Line', cell: (row) => row.line, align: 'right' },
              { id: 'medicine', header: 'Medicine', cell: (row) => row.medicine },
              { id: 'dosage', header: 'Dosage', cell: (row) => row.dosage },
              { id: 'frequency', header: 'Frequency', cell: (row) => row.frequency },
              { id: 'duration', header: 'Duration', cell: (row) => row.duration },
              { id: 'quantity', header: 'Quantity', cell: (row) => row.quantity, align: 'right' },
              { id: 'instructions', header: 'Instructions', cell: (row) => row.instructions },
            ]}
          />
        </DocumentSection>

        {data.advice && (
          <DocumentSection title="Instructions / Advice">
            <InformationBlock>
              <p className="document-paragraph">{data.advice}</p>
            </InformationBlock>
          </DocumentSection>
        )}

        <DocumentFooter>
          <div className="flex items-end justify-between gap-6">
            <SignatureBlock label="Doctor Signature" />
            <QrPlaceholder />
            <PageNumber current={1} />
          </div>
        </DocumentFooter>
      </DocumentPage>
    );
  },
};
