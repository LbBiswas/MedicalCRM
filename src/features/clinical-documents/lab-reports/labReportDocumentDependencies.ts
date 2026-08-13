export const LAB_REPORT_DOCUMENT_BACKEND_DEPENDENCIES = [
  'LabOrderResponseDto does not currently provide a dedicated report number; the template uses the order number as the visible report identifier.',
  'LabOrderResponseDto does not currently provide a laboratory name; the template omits laboratory name rather than fabricating it.',
  'LabOrderResponseDto does not currently provide patient age; the template omits age rather than fabricating it.',
  'LabOrderResponseDto does not currently provide patient gender; the template omits gender rather than fabricating it.',
  'LabOrderResponseDto does not currently provide sample ID or specimen type; the template omits these fields rather than fabricating them.',
  'LabOrderResponseDto items do not include result text, unit, reference range or interpretation; the table renders test/status data and leaves unavailable result columns blank.',
  'LabOrderResponseDto does not currently provide authorized-by display data; the template omits authorized-by rather than exposing internal user IDs.',
] as const;
