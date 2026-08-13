export const BILLING_DOCUMENT_TEMPLATE_IDS = {
  INVOICE: 'billing.invoice.v1',
  FINAL_BILL: 'billing.final-bill.v1',
  PAYMENT_RECEIPT: 'billing.payment-receipt.v1',
  REFUND_RECEIPT: 'billing.refund-receipt.v1',
} as const;

export type BillingDocumentTemplateId =
  (typeof BILLING_DOCUMENT_TEMPLATE_IDS)[keyof typeof BILLING_DOCUMENT_TEMPLATE_IDS];
