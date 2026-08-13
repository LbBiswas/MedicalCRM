import {
  DocumentHeader,
  DocumentPage,
  DocumentSection,
  InformationBlock,
  type DocumentTemplate,
} from '../../document-framework';
import type { BillingDocumentContextData } from './billingDocumentContexts';
import { BILLING_DOCUMENT_TEMPLATE_IDS } from './billingDocumentTemplateIds';
import { BillingDocumentFooter, BillingLines, BillingRows } from './BillingDocumentTemplateParts';

const supportedFields = ['rows', 'lines'];
const now = '2026-07-29T00:00:00.000Z';

function billingData(data: Record<string, unknown>): BillingDocumentContextData {
  return data as BillingDocumentContextData;
}

export const invoiceDocumentTemplate: DocumentTemplate = {
  metadata: {
    templateId: BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE,
    templateName: 'Billing Invoice',
    version: '1.0.0',
    supportedDataModel: 'InvoiceResponseDto',
    status: 'active',
    createdAt: now,
    updatedAt: now,
  },
  layout: {
    paperSize: 'A4',
    orientation: 'portrait',
    requiredFields: ['rows'],
    businessIdentifierFields: ['rows'],
    supportedFields,
  },
  render: (context) => (
    <DocumentPage>
      <DocumentHeader
        hospital={context.hospital}
        title="Invoice"
        documentNumber={context.metadata.documentNumber}
      />
      <DocumentSection title="Invoice Summary">
        <InformationBlock>
          <BillingRows rows={billingData(context.data).rows} />
        </InformationBlock>
      </DocumentSection>
      <BillingLines lines={billingData(context.data).lines} />
      <BillingDocumentFooter />
    </DocumentPage>
  ),
};

export const finalBillDocumentTemplate: DocumentTemplate = {
  metadata: {
    templateId: BILLING_DOCUMENT_TEMPLATE_IDS.FINAL_BILL,
    templateName: 'Billing Final Bill',
    version: '1.0.0',
    supportedDataModel: 'InvoiceResponseDto',
    status: 'active',
    createdAt: now,
    updatedAt: now,
  },
  layout: {
    paperSize: 'A4',
    orientation: 'portrait',
    requiredFields: ['rows'],
    businessIdentifierFields: ['rows'],
    supportedFields,
  },
  render: (context) => (
    <DocumentPage>
      <DocumentHeader
        hospital={context.hospital}
        title="Final Bill"
        documentNumber={context.metadata.documentNumber}
      />
      <DocumentSection title="Final Settlement Summary">
        <InformationBlock>
          <BillingRows rows={billingData(context.data).rows} />
        </InformationBlock>
      </DocumentSection>
      <BillingDocumentFooter />
    </DocumentPage>
  ),
};

export const paymentReceiptDocumentTemplate: DocumentTemplate = {
  metadata: {
    templateId: BILLING_DOCUMENT_TEMPLATE_IDS.PAYMENT_RECEIPT,
    templateName: 'Payment Receipt',
    version: '1.0.0',
    supportedDataModel: 'ReceiptResponseDto',
    status: 'active',
    createdAt: now,
    updatedAt: now,
  },
  layout: {
    paperSize: 'A4',
    orientation: 'portrait',
    requiredFields: ['rows'],
    businessIdentifierFields: ['rows'],
    supportedFields,
  },
  render: (context) => (
    <DocumentPage>
      <DocumentHeader
        hospital={context.hospital}
        title="Payment Receipt"
        documentNumber={context.metadata.documentNumber}
      />
      <DocumentSection title="Receipt Information">
        <InformationBlock>
          <BillingRows rows={billingData(context.data).rows} />
        </InformationBlock>
      </DocumentSection>
      <BillingDocumentFooter />
    </DocumentPage>
  ),
};

export const refundReceiptDocumentTemplate: DocumentTemplate = {
  metadata: {
    templateId: BILLING_DOCUMENT_TEMPLATE_IDS.REFUND_RECEIPT,
    templateName: 'Refund Receipt',
    version: '1.0.0',
    supportedDataModel: 'RefundResponseDto',
    status: 'active',
    createdAt: now,
    updatedAt: now,
  },
  layout: {
    paperSize: 'A4',
    orientation: 'portrait',
    requiredFields: ['rows'],
    businessIdentifierFields: ['rows'],
    supportedFields,
  },
  render: (context) => (
    <DocumentPage>
      <DocumentHeader
        hospital={context.hospital}
        title="Refund Receipt"
        documentNumber={context.metadata.documentNumber}
      />
      <DocumentSection title="Refund Information">
        <InformationBlock>
          <BillingRows rows={billingData(context.data).rows} />
        </InformationBlock>
      </DocumentSection>
      <BillingDocumentFooter />
    </DocumentPage>
  ),
};

export const billingDocumentTemplates = [
  invoiceDocumentTemplate,
  finalBillDocumentTemplate,
  paymentReceiptDocumentTemplate,
  refundReceiptDocumentTemplate,
] as const;
