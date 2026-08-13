export const LAB_REPORT_DOCUMENT_TEMPLATE_IDS = {
  LAB_REPORT: 'clinical.lab-report.v1',
} as const;

export type LabReportDocumentTemplateId =
  (typeof LAB_REPORT_DOCUMENT_TEMPLATE_IDS)[keyof typeof LAB_REPORT_DOCUMENT_TEMPLATE_IDS];
