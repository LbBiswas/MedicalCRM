export const PRESCRIPTION_DOCUMENT_TEMPLATE_IDS = {
  PRESCRIPTION: 'clinical.prescription.v1',
} as const;

export type PrescriptionDocumentTemplateId =
  (typeof PRESCRIPTION_DOCUMENT_TEMPLATE_IDS)[keyof typeof PRESCRIPTION_DOCUMENT_TEMPLATE_IDS];
