import {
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
import { ClinicalResultTable } from '../components/ClinicalResultTable';
import type { LabReportDocumentContextData } from './labReportDocumentContexts';
import { LabReportRows } from './LabReportDocumentTemplateParts';
import { LAB_REPORT_DOCUMENT_TEMPLATE_IDS } from './labReportDocumentTemplateIds';

const now = '2026-07-29T00:00:00.000Z';

function labReportData(data: Record<string, unknown>): LabReportDocumentContextData {
  return data as LabReportDocumentContextData;
}

export const labReportDocumentTemplate: DocumentTemplate = {
  metadata: {
    templateId: LAB_REPORT_DOCUMENT_TEMPLATE_IDS.LAB_REPORT,
    templateName: 'Clinical Lab Report',
    version: '1.0.0',
    supportedDataModel: 'LabOrderResponseDto',
    status: 'active',
    createdAt: now,
    updatedAt: now,
  },
  layout: {
    paperSize: 'A4',
    orientation: 'portrait',
    requiredFields: [
      'laboratoryRows',
      'patientRows',
      'doctorRows',
      'sampleRows',
      'reportRows',
      'resultRows',
    ],
    businessIdentifierFields: ['laboratoryRows', 'patientRows', 'doctorRows', 'reportRows'],
    supportedFields: [
      'laboratoryRows',
      'patientRows',
      'doctorRows',
      'sampleRows',
      'reportRows',
      'resultRows',
      'interpretation',
    ],
  },
  render: (context) => {
    const data = labReportData(context.data);

    return (
      <DocumentPage>
        <DocumentHeader
          hospital={context.hospital}
          title="Lab Report"
          documentNumber={context.metadata.documentNumber}
        />

        <DocumentSection title="Laboratory Information">
          <InformationBlock>
            <LabReportRows rows={data.laboratoryRows} />
          </InformationBlock>
        </DocumentSection>

        <DocumentSection title="Patient Information">
          <InformationBlock>
            <LabReportRows rows={data.patientRows} />
          </InformationBlock>
        </DocumentSection>

        <DocumentSection title="Ordering Doctor">
          <InformationBlock>
            <LabReportRows rows={data.doctorRows} />
          </InformationBlock>
        </DocumentSection>

        <DocumentSection title="Sample Information">
          <InformationBlock>
            <LabReportRows rows={data.sampleRows} />
          </InformationBlock>
        </DocumentSection>

        <DocumentSection title="Report Information">
          <InformationBlock>
            <LabReportRows rows={data.reportRows} />
          </InformationBlock>
        </DocumentSection>

        <DocumentSection title="Investigation Results">
          <ClinicalResultTable rows={data.resultRows} />
        </DocumentSection>

        {data.interpretation && (
          <DocumentSection title="Interpretation">
            <InformationBlock>
              <p className="document-paragraph">{data.interpretation}</p>
            </InformationBlock>
          </DocumentSection>
        )}

        <DocumentFooter>
          <div className="flex items-end justify-between gap-6">
            <SignatureBlock label="Authorized Signature" />
            <QrPlaceholder />
            <PageNumber current={1} />
          </div>
        </DocumentFooter>
      </DocumentPage>
    );
  },
};
