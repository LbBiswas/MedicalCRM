export const BILLING_DOCUMENT_BACKEND_DEPENDENCIES = [
  'Dedicated billing document print permissions are not exposed by the backend; templates reuse corresponding read permissions.',
  'Hospital branding, legal letterhead, and configured signatures are not exposed by Billing DTOs; framework theme configuration must provide them.',
  'Receipt and refund DTOs do not expose patient demographics; templates display supported business identifiers only.',
  'Final Bill uses backend-provided invoice settlement fields only; dedicated final-bill settlement DTO is a future backend dependency.',
  'PDF generation requires a concrete PDF adapter implementation; the framework currently provides the adapter abstraction.',
  'Document audit persistence requires a backend audit endpoint; frontend hooks currently expose lifecycle events without inventing APIs.',
] as const;
