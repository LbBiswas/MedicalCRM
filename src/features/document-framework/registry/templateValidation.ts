import type { DocumentTemplate, DocumentValidationResult } from '../types';

export function validateTemplate(
  template: DocumentTemplate,
  existingTemplateIds: readonly string[] = []
): DocumentValidationResult {
  const errors: string[] = [];
  const { metadata, layout } = template;

  if (!metadata.templateId.trim()) errors.push('Template ID is required.');
  if (!metadata.templateName.trim()) errors.push('Template name is required.');
  if (!metadata.version.trim()) errors.push('Template version is required.');
  if (!metadata.supportedDataModel.trim()) errors.push('Supported data model is required.');
  if (!metadata.createdAt.trim()) errors.push('Template createdAt metadata is required.');
  if (!metadata.updatedAt.trim()) errors.push('Template updatedAt metadata is required.');
  if (existingTemplateIds.includes(metadata.templateId))
    errors.push(`Template ID '${metadata.templateId}' is already registered.`);
  if (!['draft', 'active', 'deprecated', 'archived'].includes(metadata.status))
    errors.push('Template status is invalid.');
  if (!['A4', 'A5', 'LETTER', 'LEGAL'].includes(layout.paperSize))
    errors.push('Template paper size is invalid.');
  if (!['portrait', 'landscape'].includes(layout.orientation))
    errors.push('Template orientation is invalid.');
  if (layout.requiredFields.length === 0)
    errors.push('At least one required data field must be declared.');
  if (layout.businessIdentifierFields.length === 0)
    errors.push('At least one business identifier mapping must be declared.');

  const unsupportedRequiredFields = layout.requiredFields.filter(
    (field) => !layout.supportedFields.includes(field)
  );
  if (unsupportedRequiredFields.length > 0) {
    errors.push(
      `Required fields are not present in supportedFields: ${unsupportedRequiredFields.join(', ')}.`
    );
  }

  const unsupportedBusinessIdentifiers = layout.businessIdentifierFields.filter(
    (field) => !layout.supportedFields.includes(field)
  );
  if (unsupportedBusinessIdentifiers.length > 0) {
    errors.push(
      `Business identifier fields are not present in supportedFields: ${unsupportedBusinessIdentifiers.join(', ')}.`
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
